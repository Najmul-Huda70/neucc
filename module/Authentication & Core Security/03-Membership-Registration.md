# Feature 3: Membership Registration Pipeline

---

## 1. 4-Step Membership Registration Flow

```mermaid
flowchart TD
    %% Step 1: Email Submission
    subgraph S1["Step 1: Email Submission & OTP Dispatch"]
        UI_S1["UI: Enter email (student@neu.ac.bd) + website_hp honeypot"] --> HP{"Honeypot filled?"}
        HP -->|Yes: Bot detected| HP_BLOCK["Silent drop: No network request"]
        HP -->|No| POST_S1["POST /api/auth/membership/send-otp"]
        
        POST_S1 --> CHK_OPEN{"SystemSettings: isMembershipOpen?"}
        CHK_OPEN -->|Closed| ERR_403["403 Forbidden: Registration currently closed"]
        
        CHK_OPEN -->|Open| CHK_DUP{"DB: prisma.user.findUnique(email)?"}
        CHK_DUP -->|Exists| ERR_400["400 Bad Request: Email already registered"]
        
        CHK_DUP -->|New| DB_OTP["DB: Upsert OtpVerification (5-min TTL, attempts = 0)"]
        DB_OTP --> MAIL_S1["Nodemailer: Send 6-digit OTP email"]
        MAIL_S1 --> ADV_S2["200 OK: UI stores state in sessionStorage & pushes #step2"]
    end

    %% Step 2: OTP Verification & Resend
    subgraph S2["Step 2: In-Step OTP Verification (#step2)"]
        ADV_S2 --> UI_S2["UI #step2: Monospace 6-digit input + 5-min live timer"]
        
        UI_S2 -->|Timer reaches 0| EXPIRED_BADGE["Shows 'Expired!' badge + Enables 'Resend' button"]
        EXPIRED_BADGE -->|Click Resend| RESEND_API["POST /send-otp ➔ Restarts 5m timer on #step2 without page jump"]
        
        UI_S2 -->|Submit 6-digit code| POST_S2["POST /api/auth/membership/verify-otp"]
        POST_S2 --> CHK_OTP{"DB: Match OtpVerification & expiresAt > now?"}
        
        CHK_OTP -->|Mismatch: attempts >= 5| DEL_BRUTE["DB: Delete OTP record ➔ 400 Bad Request (Invalidated)"]
        CHK_OTP -->|Mismatch: attempts < 5| INC_TRY["DB: attempts++ ➔ 400 Bad Request (Remaining tries shown)"]
        CHK_OTP -->|Expired| ERR_EXP["400 Bad Request: OTP expired"]
        
        CHK_OTP -->|Match| DEL_OTP["DB: Delete verified OTP record (Single-use guaranteed)"]
        DEL_OTP --> SET_VER_COOKIE["Set Cookie: membership_verified JWT (5m TTL, HttpOnly)"]
        SET_VER_COOKIE --> ADV_S3["200 OK: UI stores state, starts 5m timer & pushes #step3"]
    end

    %% Step 3: Registration Submission
    subgraph S3["Step 3: Registration Submission (#step3)"]
        ADV_S3 --> UI_S3["UI #step3: Student ID, Name, Session + 5-min live timer banner"]
        
        UI_S3 -->|Click '← Change Email' or Reload when expired| CANCEL_API["POST /api/auth/membership/expire-otp"]
        CANCEL_API --> WIPE_RESET["DB: Delete OtpVerification + Clear cookie ➔ UI resets to Step 1"]
        
        UI_S3 -->|Submit details within 5 mins| POST_S3["POST /api/auth/membership"]
        POST_S3 --> CHK_JWT{"Verify membership_verified JWT cookie?"}
        CHK_JWT -->|Missing / Expired > 5m| ERR_401["401 Unauthorized: Verification session expired"]
        
        CHK_JWT -->|Valid| CHK_MEM_DUP{"DB: User exists by userId or email?"}
        CHK_MEM_DUP -->|Duplicate found| ERR_400_DUP["400 Bad Request: Student ID or Email already exists"]
        
        CHK_MEM_DUP -->|Unique| CREATE_USER["DB: Create User (role: MEMBER, status: DEACTIVATED, isPasswordChanged: false)"]
        CREATE_USER --> MAIL_PENDING["Nodemailer: Send application pending notification"]
        MAIL_PENDING --> CLEANUP["DB: Delete lingering OTP records + Expire membership_verified cookie (maxAge: 0)"]
        CLEANUP --> ADV_S4["201 Created: UI wipes sessionStorage & transitions to Step 4"]
    end

    %% Step 4: Success View
    subgraph S4["Step 4: Success Card"]
        ADV_S4 --> UI_S4["UI: 'Application Submitted Successfully' card + Pending Approval badge + 'Go to Homepage' button"]
    end
```

---

## 2. At-a-Glance Decision & Logic Table

| Step / Phase | Condition / Trigger | Database / Redis / Cookie Action | Response Status | UI / Client Action |
|---|---|---|---|---|
| **Step 1: Bot Filter** | Honeypot `website_hp` populated | None | No network call | Silent drop, prevents bot spam |
| **Step 1: Registration Window** | `isMembershipOpen === false` | None | `403 Forbidden` | Banner: "Membership registration currently closed" |
| **Step 1: Duplicate Member** | Email already in `User` table | None | `400 Bad Request` | Inline error: "This email is already registered" |
| **Step 1: OTP Dispatch** | New student email | Upserts `OtpVerification` (5m TTL, `attempts: 0`), sends email | `200 OK` | Saves `sessionStorage`, transitions to `#step2` |
| **Step 2: Live Expiration** | Step 2 countdown hits `00:00` | None | None | Replaces timer with `Expired!` badge, enables `[Resend]` |
| **Step 2: In-Step Resend** | User clicks `[Resend]` on `#step2` | Generates new OTP in DB (+5m), dispatches email | `200 OK` | Restarts 5m countdown on `#step2` without page reload |
| **Step 2: Brute-Force Defense** | Wrong OTP submitted 5 times | Deletes OTP from `OtpVerification` immediately | `400 Bad Request` | Invalidates code: "Too many attempts. Request a new OTP" |
| **Step 2: Valid Verification** | Correct 6-digit OTP | Deletes OTP row (single-use), sets `membership_verified` JWT cookie (5m) | `200 OK` | Saves `sessionStorage`, starts 5m timer, pushes `#step3` |
| **Step 3: Session Expiry** | 5-minute details window lapses | Rejects submit / Page reload triggers `/expire-otp` | `401 Unauthorized` | Disables submit, prompts restart from Step 1 |
| **Step 3: Change Email** | User clicks `← Change Email Address` | Deletes `OtpVerification` row, clears `membership_verified` cookie | `200 OK` | Wipes `sessionStorage`, resets URL to root, returns to Step 1 |
| **Step 3: Duplicate Check** | `userId` or `email` already exists | None | `400 Bad Request` | Inline field error specifying duplicate Student ID or Email |
| **Step 3: Successful Register** | Valid details within 5 mins | Inserts `User` (`role: MEMBER`, `status: DEACTIVATED`), deletes cookie | `201 Created` | Clears `sessionStorage`, renders Step 4 confirmation card |
| **Step 4: Completion** | Application pending review | Acknowledgment email sent asynchronously | None | Shows application details + `Go to Homepage` (`/`) |
