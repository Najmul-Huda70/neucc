# Feature 4: Forgot Password Recovery Pipeline

---

## 1. 3-Step Password Recovery Flow

```mermaid
flowchart TD
    %% Step 1: Identifier Lookup & OTP Dispatch
    subgraph S1["Step 1: User Lookup & 2-Minute OTP Dispatch"]
        UI_S1["UI: Enter User ID or Email (identifier)"] --> RL_CHK{"Edge / Redis: 10 req / 5 min?"}
        RL_CHK -->|Exceeded| ERR_429["429: Show <AuthRateLimitBanner /> with live countdown"]
        RL_CHK -->|Allowed| POST_S1["POST /api/auth/forgot-password/send-otp"]
        
        POST_S1 --> DB_USER{"DB: Query User by userId or email"}
        DB_USER -->|Not Found| ERR_404["404 Not Found: User ID or Email not found"]
        DB_USER -->|Status != ACTIVE| ERR_403["403 Forbidden: Account deactivated/closed"]
        
        DB_USER -->|Active User| GEN_OTP["Generate 6-digit numeric OTP (2-min validity)"]
        GEN_OTP --> DB_SAVE_OTP["DB: Update User (resetOtp, resetOtpExpiresAt = now + 2m, resetOtpAttempts = 0)"]
        DB_SAVE_OTP --> MAIL_OTP["Nodemailer: Send reset OTP email with club logo"]
        MAIL_OTP --> ADV_S2["200 OK: UI saves state to sessionStorage & pushes #step-2"]
    end

    %% Step 2: OTP Verification & Window Extension
    subgraph S2["Step 2: In-Step OTP Verification (#step-2)"]
        ADV_S2 --> UI_S2["UI #step-2: Monospace 6-digit input + 2-min live countdown timer"]
        
        UI_S2 -->|Timer reaches 0| BADGE_EXP["Shows 'Expired!' badge + Enables 'Resend' button"]
        BADGE_EXP -->|Click Resend| RESEND_OTP["POST /send-otp ➔ Restarts 2m timer on #step-2 without page reload"]
        
        UI_S2 -->|Submit 6-digit OTP| POST_S2["POST /api/auth/forgot-password/verify-otp"]
        POST_S2 --> VERIFY_DB{"DB: Match user.resetOtp & expiresAt > now?"}
        
        VERIFY_DB -->|Expired| ERR_VER_EXP["400 Bad Request: OTP has expired"]
        VERIFY_DB -->|Mismatch: attempts >= 5| DB_PURGE["DB: Set resetOtp = null, attempts = 0 ➔ 400 Bad Request (Invalidated)"]
        VERIFY_DB -->|Mismatch: attempts < 5| DB_INC["DB: resetOtpAttempts++ ➔ 400 Bad Request (Attempts remaining)"]
        
        VERIFY_DB -->|Match| EXTEND_WIN["DB: Extend resetOtpExpiresAt by +5 mins, resetOtpAttempts = 0"]
        EXTEND_WIN --> ADV_S3["200 OK: UI saves state, starts 5m timer & pushes #step-3"]
    end

    %% Step 3: Password Reset & Audit
    subgraph S3["Step 3: Password Reset & Database Update (#step-3)"]
        ADV_S3 --> UI_S3["UI #step-3: <PasswordRequirements /> checklist + inputs + 5-min timer"]
        
        UI_S3 -->|Click 'Back to Login' / 'Go to Club'| CANCEL_RESET["POST /expire-otp (keepalive: true)"]
        CANCEL_RESET --> DB_CLEAR["DB: Set resetOtp = null, resetOtpExpiresAt = null ➔ UI wipes state"]
        
        UI_S3 -->|Submit newPassword within 5 mins| POST_S3["POST /api/auth/forgot-password/reset-password"]
        POST_S3 --> CHK_WIN{"DB: Match resetOtp & now <= resetOtpExpiresAt?"}
        
        CHK_WIN -->|Window lapsed / Mismatch| ERR_WIN["400 Bad Request: Reset window expired"]
        CHK_WIN -->|Valid| HASH_12["bcrypt.hash(newPassword, 12 rounds)"]
        
        HASH_12 --> DB_UPDATE["DB: Update password, resetOtp = null, isPasswordChanged = true"]
        DB_UPDATE --> LOG_AUDIT["DB: Log 'PASSWORD_RESET' in AuthLog (IP, User Agent)"]
        LOG_AUDIT --> S3_DONE["200 OK: UI wipes sessionStorage, resets URL ➔ Redirect to /login"]
    end
```

---

## 2. At-a-Glance Decision & Logic Table

| Step / Phase | Condition / Trigger | Database / Redis Action | Response Status | UI / Client Action |
|---|---|---|---|---|
| **Step 1: Rate Limiter** | > 10 requests in 5 min | Redis sets `penalty:auth:<ip>` (300s) | `429 Too Many Requests` | Form disabled, `<AuthRateLimitBanner />` countdown |
| **Step 1: User Lookup** | User not found in DB | None | `404 Not Found` | Inline error: "User ID or Email not found" |
| **Step 1: Account Status** | `status !== 'ACTIVE'` | None | `403 Forbidden` | Alert: "Your account is deactivated/closed" |
| **Step 1: OTP Dispatch** | Active account found | Saves `resetOtp` (2m TTL, `attempts: 0`), sends email | `200 OK` | Saves `sessionStorage`, displays masked email, pushes `#step-2` |
| **Step 2: Live Expiration** | 2-minute timer hits `00:00` | None | None | Replaces timer with `Expired!` badge, enables `[Resend]` |
| **Step 2: In-Step Resend** | User clicks `[Resend]` on `#step-2` | Generates new OTP in DB (+2m), sends fresh email | `200 OK` | Restarts 2m countdown on `#step-2` without jumping back |
| **Step 2: Brute-Force Guard** | 5 incorrect OTP submissions | Purges `resetOtp` and `resetOtpExpiresAt` to `null` | `400 Bad Request` | Invalidates code: "Too many attempts. Request a new OTP" |
| **Step 2: Valid Verification** | Correct 6-digit OTP submitted | Extends `resetOtpExpiresAt` by +5 mins in DB | `200 OK` | Saves verified state, starts 5m timer, pushes `#step-3` |
| **Step 3: On-Demand Cancel** | User clicks `Back to Login` | DB sets `resetOtp = null`, `resetOtpExpiresAt = null` | `200 OK` | Purges `sessionStorage`, resets URL to root, exits flow |
| **Step 3: Window Expiry** | 5-minute authorized window lapses | Rejects submission | `400 Bad Request` | Displays `EXPIRED` badge, disables submit button |
| **Step 3: Password Update** | Valid new password submitted | Hashes bcrypt (12 rounds), updates DB, logs `PASSWORD_RESET` | `200 OK` | Clears `sessionStorage`, displays toast, redirects to `/login` |
