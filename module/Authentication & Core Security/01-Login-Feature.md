# Feature 1: Login & Single Sign-On (SSO)

---

## 1. Standard & First-Time Login Flow

```mermaid
flowchart TD
    UI1["UI: User enters userId, password, rememberMe"] --> RL{"Edge / Redis: 10 req / 5 min?"}
    RL -->|Limit Exceeded| RL_ERR["429: Show <AuthRateLimitBanner /> with live countdown"]
    RL -->|Allowed| DB_USER["DB: Query User by unique userId"]
    
    DB_USER -->|Not Found| ERR_401["401: Invalid User ID or Password"]
    DB_USER -->|DEACTIVATED / CLOSED| ERR_403["403: Account is deactivated/closed"]
    DB_USER -->|lockedUntil > now| ERR_423["423: Account locked (Remaining mins shown)"]
    
    DB_USER -->|Active| BCRYPT{"bcrypt.compare(password, user.password)"}
    BCRYPT -->|Mismatch| ATTEMPTS{"Failed Attempts >= 10?"}
    ATTEMPTS -->|Yes| LOCK_DB["DB: Set lockedUntil = now + 15m ➔ 423 Locked"]
    ATTEMPTS -->|No| INC_DB["DB: failedLoginAttempts++ ➔ 401 with remaining tries"]
    
    BCRYPT -->|Match| RESET_FAIL["DB: Reset failedLoginAttempts = 0, lockedUntil = null"]
    RESET_FAIL --> CHK_PASS{"isPasswordChanged == false?"}
    
    CHK_PASS -->|Yes: No newPassword| V2_VIEW["200 OK: requirePasswordChange ➔ UI switches to VIEW 2"]
    V2_VIEW --> UI_V2["UI VIEW 2: Shows <PasswordRequirements /> checklist & newPassword"]
    UI_V2 --> SUBMIT_V2["POST /login with userId, password, newPassword, confirmPassword"]
    SUBMIT_V2 --> UPDATE_PASS["DB: Hash new password (10 rounds), set isPasswordChanged = true, Log PASSWORD_RESET"]
    
    CHK_PASS -->|No: Standard Login| SESS["DB: Create RefreshToken (sid, IP, UA, 7d/30d TTL)"]
    UPDATE_PASS --> SESS
    
    SESS --> JWT["jose: Sign 15-min JWT token with { userId, name, role, status, sid }"]
    JWT --> AUDIT["DB: Log 'LOGIN' in AuthLog (IP, User Agent)"]
    AUDIT --> COOKIES["Set Cookies: token (15m, HttpOnly) + refreshToken (7d/30d, HttpOnly)"]
    COOKIES --> DASH["UI: toast.success() ➔ router.push('/dashboard')"]
```

### At-a-Glance Decision & Logic Table

| Check / Step | Condition | Database / Redis Action | Response Status | UI / Client Action |
|---|---|---|---|---|
| **Rate Limit** | > 10 requests in 5 min | Redis sets `penalty:auth:<ip>` (300s) | `429 Too Many Requests` | Form disabled, `<AuthRateLimitBanner />` countdown |
| **User Existence** | `user == null` | None | `401 Unauthorized` | Inline error: "Invalid User ID or Password" |
| **Account Status** | `status != 'ACTIVE'` | None | `403 Forbidden` | Alert: "Your account is deactivated/closed" |
| **Account Lockout** | `lockedUntil > now` | None | `423 Locked` | Displays remaining lockout minutes |
| **Password Check** | Hash mismatch | `failedLoginAttempts++` (10 tries = 15m lock) | `401` / `423` | Shows remaining attempts (e.g. 3 attempts left) |
| **First-Time Login** | `isPasswordChanged: false` | None (initially) | `200 OK { requirePasswordChange: true }` | Switches to **VIEW 2** with checklist |
| **Password Update** | Valid new password | Update hash (10 rounds), `isPasswordChanged = true` | `200 OK` | Records `PASSWORD_RESET` audit log |
| **Session & Token** | Login authenticated | Create `RefreshToken` row (`sid`), Log `LOGIN` | `200 OK` | Sets `token` (15m) & `refreshToken` (7d/30d) cookies ➔ `/dashboard` |

---

## 2. Google OAuth 2.0 Single Sign-On Flow

```mermaid
flowchart TD
    G_BTN["UI: User clicks 'Continue with Google'"] --> G_INIT["GET /api/auth/google: Generate 32-byte crypto state"]
    G_INIT --> G_COOKIE["Set Cookie: oauth_state (10 min, SameSite=Lax, HttpOnly)"]
    G_COOKIE --> G_REDIRECT["302 Redirect to accounts.google.com consent screen"]
    G_REDIRECT --> G_AUTH["Google: User authenticates & approves scopes"]
    G_AUTH --> G_CB["302 Redirect to /api/auth/callback/google?code=...&state=..."]
    
    G_CB --> V_STATE{"Query state == oauth_state cookie?"}
    V_STATE -->|Mismatch / Missing| ERR_STATE["Redirect /login?error=invalid_state ➔ toast.error()"]
    V_STATE -->|Match| EX_CODE["POST https://oauth2.googleapis.com/token (Exchange code)"]
    
    EX_CODE --> G_USER["GET https://www.googleapis.com/oauth2/v2/userinfo ➔ Get verified email"]
    G_USER --> DB_MEMBER{"DB: Query User where email == googleEmail"}
    
    DB_MEMBER -->|Not in Database| ERR_NOTFOUND["Redirect /login?error=user_not_found (Self-registration forbidden)"]
    DB_MEMBER -->|Status != ACTIVE| ERR_INACTIVE["Redirect /login?error=account_deactivated"]
    
    DB_MEMBER -->|Active Member Found| G_SESS["DB: Create RefreshToken row (rememberMe: 30 days)"]
    G_SESS --> G_JWT["jose: Sign 15-min JWT access token with user claims"]
    G_JWT --> G_AUDIT["DB: Log 'LOGIN' in AuthLog, Delete oauth_state cookie"]
    G_AUDIT --> G_COOKIES["Set Cookies: token (15m) + refreshToken (30d) HttpOnly"]
    G_COOKIES --> G_DASH["302 Redirect to /dashboard ➔ UI cleans URL via router.replace()"]
```

### At-a-Glance Google OAuth Table

| Step | Check / Condition | System Action | Result |
|---|---|---|---|
| **Initiate** | User clicks Google button | Generates random 32-byte `state`, sets `oauth_state` cookie | 302 Redirect to Google Consent URL |
| **Anti-CSRF** | `state !== cookie.oauth_state` | Rejects tainted redirect | 302 to `/login?error=invalid_state` |
| **Member Check** | Email not in club database | Registration is restricted to pre-registered members | 302 to `/login?error=user_not_found` |
| **Member Status** | Status `DEACTIVATED` / `CLOSED` | Blocks deactivated accounts | 302 to `/login?error=account_deactivated` |
| **Session Issue** | Active registered member | DB `RefreshToken` + 15-min JWT + Delete `oauth_state` | 302 to `/dashboard` + Auth Cookies |
