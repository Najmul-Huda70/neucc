# Feature 2: Token Refresh & Session Logout

---

## 1. Background Token Refresh Flow (`POST /api/auth/refresh`)

```mermaid
flowchart TD
    CLIENT["Client: Background interval or 401 interceptor"] --> READ_C{"Read refreshToken HttpOnly cookie"}
    
    READ_C -->|Missing| ERR_401["401: Clear cookies ➔ UI redirects to /login"]
    READ_C -->|Present| HASH["hashToken(cookie): Compute SHA-256 digest"]
    
    HASH --> DB_SESS["DB: Query prisma.refreshToken where tokenHash matches"]
    
    DB_SESS --> CHK_VALID{"Session exists & expiresAt > now & status == ACTIVE?"}
    CHK_VALID -->|No: Expired or Revoked| CLEAR_401["401: Clear cookies ➔ UI redirects to /login"]
    
    CHK_VALID -->|Yes: Valid Session| ROTATE["Generate new 64-char random refresh token"]
    ROTATE --> DB_UP["DB: Update tokenHash = newHash, extend expiresAt (7d or 30d)"]
    
    DB_UP --> SIGN_JWT["jose: Sign fresh 15-minute JWT access token with sid"]
    SIGN_JWT --> SET_COOKIES["Set Cookies: token (15m) + refreshToken (7d/30d) HttpOnly Strict"]
    SET_COOKIES --> RES_200["200 OK: Return user claims ➔ Client retries pending requests"]
```

### At-a-Glance Token Refresh Table

| Check / Step | Condition | Database / Redis Action | Response Status | UI / Client Action |
|---|---|---|---|---|
| **Missing Cookie** | No `refreshToken` cookie provided | None | `401 Unauthorized` | Clears client session state, redirects to `/login` |
| **Expired Session** | `new Date() > expiresAt` | None | `401 Unauthorized` | Clears cookies (`maxAge: 0`), redirects to `/login` |
| **Account Status** | `user.status !== 'ACTIVE'` | None | `401 Unauthorized` | Clears cookies, redirects with deactivation message |
| **Valid Rotation** | Active session in PostgreSQL | DB updates `tokenHash` + extends expiry (7d / 30d sliding window) | `200 OK` | Sets rotated `refreshToken` + fresh `token` (15m) cookies seamlessly |

---

## 2. Session Logout & Deterministic Revocation Flow (`POST /api/auth/logout`)

```mermaid
flowchart TD
    UI_LOGOUT["UI: User clicks 'Logout' button"] --> REQ["POST /api/auth/logout with HttpOnly cookies"]
    REQ --> CHK_TOK{"token & refreshToken present?"}
    
    CHK_TOK -->|Access Token Present| JWT_VERIFY["jwtVerify: Decode payload, extract sid & remaining TTL"]
    JWT_VERIFY --> REDIS_BL["Redis: SET blacklist:<token> = '1' (EX = remaining TTL)"]
    REDIS_BL --> REDIS_SID["Redis: SET blacklist:sid:<sid> = '1' (EX = remaining TTL)"]
    REDIS_SID --> AUDIT["DB: Log 'LOGOUT' in AuthLog (IP, User Agent)"]
    
    CHK_TOK -->|Refresh Token Present| HASH_DEL["hashToken(cookie): SHA-256 digest"]
    HASH_DEL --> DB_DEL["DB: Delete prisma.refreshToken where tokenHash matches"]
    
    AUDIT --> WIPE_COOKIES["Response: Expire cookies (token maxAge: 0, refreshToken maxAge: 0)"]
    DB_DEL --> WIPE_COOKIES
    
    WIPE_COOKIES --> UI_RES["200 OK: UI wipes local state ➔ toast.success() ➔ router.push('/login')"]
```

### At-a-Glance Logout Table

| Action / Step | Trigger / Condition | Database / Redis Action | Response Status | UI / Client Action |
|---|---|---|---|---|
| **Access Token Blacklist** | Active JWT present in cookie | Redis sets `blacklist:<token>` & `blacklist:sid:<sid>` (TTL = remaining seconds) | `200 OK` | Edge proxy immediately intercepts and rejects token |
| **Session Revocation** | Refresh token present | DB deletes `prisma.refreshToken` row permanently | `200 OK` | Long-term session completely terminated |
| **Audit Logging** | User initiated logout | DB logs `LOGOUT` in `AuthLog` table | `200 OK` | Permanent security audit record kept |
| **Cookie Wipe** | Always upon logout | Set `token` and `refreshToken` `maxAge: 0` | `200 OK` | Browser wipes cookies ➔ UI redirects to `/login` |
