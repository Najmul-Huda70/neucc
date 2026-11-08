# Feature 5: Dashboard Security & Activity Logs

---

## 1. Event Capture & Anomaly Detection Flow

```mermaid
flowchart TD
    EVT["Authentication Event Triggered: LOGIN, LOGOUT, or PASSWORD_RESET"] --> CALL["logAuthEvent(userId, action, req): Extract Client IP & User Agent"]
    
    CALL --> CHK_ACT{"Is Action == LOGIN?"}
    CHK_ACT -->|No: LOGOUT / RESET| DB_INSERT["DB: Insert record into prisma.authLog (action, ip, userAgent)"]
    
    CHK_ACT -->|Yes: LOGIN| DB_PAST["DB: Query previous 50 logins for this userId"]
    DB_PAST --> CHK_ANOMALY{"Has past history & (Unrecognized IP or Device)?"}
    
    CHK_ANOMALY -->|Normal / Known Device| DB_INSERT
    CHK_ANOMALY -->|Novel IP or Device Detected| ALERT_MAIL["Nodemailer: sendLoginAlertEmail (Out-of-band non-blocking security alert)"]
    ALERT_MAIL --> DB_INSERT
    
    DB_INSERT --> DONE["Audit record persisted immutably"]
```

---

## 2. Active Sessions Management & Remote Revocation Flow

```mermaid
flowchart TD
    UI_TAB["UI: User opens 'Active Sessions' tab"] --> GET_SESS["GET /api/logs/sessions"]
    
    GET_SESS --> DB_QUERY["DB: Query prisma.refreshToken where userId matches & expiresAt > now"]
    DB_QUERY --> PARSE_DEV["parseDeviceInfo(): Extract OS, Browser, Form Factor (Desktop / Mobile)"]
    PARSE_DEV --> TAG_CURR["Compare SHA-256 hash of cookie: Tag isCurrent: true for active browser"]
    TAG_CURR --> SHOW_DEVICES["UI: Render session list with 'Current Device' badge & revoke buttons"]
    
    SHOW_DEVICES --> REVOKE_ACT{"User clicks Revoke"}
    
    REVOKE_ACT -->|Revoke Single Remote Device| DEL_ONE["DELETE /api/logs/sessions { sessionId }"]
    DEL_ONE --> DB_DEL_ONE["DB: Delete prisma.refreshToken by sessionId"]
    DB_DEL_ONE --> REDIS_BL_ONE["Redis: SET blacklist:sid:<sessionId> = '1' (EX = 900s)"]
    REDIS_BL_ONE --> UI_UPDATE_ONE["200 OK: UI removes revoked session card from list"]
    
    REVOKE_ACT -->|Revoke All Other Devices| DEL_ALL["DELETE /api/logs/sessions { revokeAllOthers: true }"]
    DEL_ALL --> DB_DEL_ALL["DB: Delete all RefreshToken records except current session hash"]
    DB_DEL_ALL --> REDIS_BL_ALL["Redis: SET blacklist:sid:<sid> for each revoked session (EX = 900s)"]
    REDIS_BL_ALL --> UI_UPDATE_ALL["200 OK: UI preserves current device, clears all others"]
```

---

## 3. Security & Activity Audit Trail UI Flow

```mermaid
flowchart TD
    UI_AUDIT["UI: User loads Activity Logs with filters (Action, Scope, Page)"] --> GET_AUDIT["GET /api/logs/audit?action=...&scope=...&page=..."]
    
    GET_AUDIT --> CHK_SCOPE{"Filter scope == 'all'?"}
    
    CHK_SCOPE -->|Yes: Admin Scope| CHK_ADMIN{"User role == 'ADMIN'?"}
    CHK_ADMIN -->|No| ERR_403["403 Forbidden: Admin role required for system-wide logs"]
    CHK_ADMIN -->|Yes| DB_ALL["DB: Query prisma.authLog joining User profile (name, email, role)"]
    
    CHK_SCOPE -->|No: scope == 'me'| DB_ME["DB: Query prisma.authLog restricted to where userId == session.userId"]
    
    DB_ALL --> PAGINATE["Apply action filter & paginate (15 items per page)"]
    DB_ME --> PAGINATE
    
    PAGINATE --> RENDER_UI["200 OK: UI renders audit table with colored action badges (LOGIN, LOGOUT, RESET)"]
```

---

## 4. At-a-Glance Decision & Logic Table

| Feature / Operation | Condition / Trigger | Database / Redis Action | Response Status | UI / Client Action |
|---|---|---|---|---|
| **Event Capture** | Login, Logout, or Password Reset | Inserts immutable row into `prisma.authLog` | Internal API | Audit trail recorded with IP and User Agent |
| **Anomaly Detection** | Login from novel IP or novel Device | Asynchronously sends `sendLoginAlertEmail` | Background | Dispatches security warning email to member |
| **Inspect Sessions** | Open Active Sessions tab | Queries `prisma.refreshToken` & parses device OS/browser | `200 OK { sessions }` | Displays active sessions, highlights `Current Device` |
| **Revoke Single Device** | User clicks revoke on a remote session | Deletes DB session + Redis `blacklist:sid:<sid>` (900s) | `200 OK` | Removes device card; target device immediately kicked |
| **Revoke Other Devices** | Clicks `Revoke All Other Sessions` | Deletes all other DB sessions + blacklists all other `sid`s | `200 OK` | Current browser stays logged in, all other devices revoked |
| **Member Audit View** | `scope="me"` (Default) | Queries `prisma.authLog` where `userId === user.userId` | `200 OK { logs }` | Displays member's own login and security history |
| **System-wide Audit** | `scope="all"` (Admin toggle) | Verifies `role === 'ADMIN'`, queries all logs with user profiles | `200 OK` / `403` | Renders system-wide audit table with student details |
