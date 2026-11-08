# Module 1: Authentication & Core Security

A technical reference and architecture map for the **Authentication & Core Security** subsystem of the Netrokona University Computer Club (NEUCC) portal.

---

## 1. Feature Documentation Index

Each sub-feature documentation file is structured with **visual Mermaid flowcharts (`flowchart TD`)** and **high-density At-a-Glance Decision Tables**:

| Document | Scope & Key Capabilities |
|---|---|
| [**01. Login & Single Sign-On (SSO)**](./01-Login-Feature.md) | Standard login, 10-attempt lockout, first-time password rotation (`isPasswordChanged: false`), Google OAuth 2.0, dual-token cookies. |
| [**02. Token Refresh & Session Logout**](./02-Token-Refresh-and-Logout.md) | Sliding-window refresh token rotation, DB session revocation, and real-time Redis token blacklisting. |
| [**03. Membership Registration Pipeline**](./03-Membership-Registration.md) | 4-step onboarding, honeypot protection, URL hash sync (`#step2`, `#step3`), in-step OTP resend, 5-minute live timer, single-use OTP purging, Step 4 confirmation card. |
| [**04. Forgot Password Recovery Pipeline**](./04-Forgot-Password.md) | 3-step recovery, 2-minute OTP dispatch, 5-minute extended reset window, 5-attempt brute-force guard, 12-round bcrypt hash, on-demand cancellation. |
| [**05. Dashboard Security & Activity Logs**](./05-Dashboard-and-Security-Logs.md) | `AuthLog` tracking, novel device/IP anomaly email alerts, active session inspection, remote device revocation via Redis, role-based audit trail UI. |

---

## 2. System Architecture & Edge Flow

```mermaid
flowchart TD
    REQ["Incoming User Request"] --> PROXY["Edge Proxy (proxy.ts)"]
    
    PROXY --> CHK_BL{"Redis: Is Token or Session (sid) Blacklisted?"}
    CHK_BL -->|Yes| REDIR_BL["302 Redirect: /login?error=session_terminated"]
    
    CHK_BL -->|No| CHK_RL{"Redis: Rate Limiter & Penalty Box?"}
    CHK_RL -->|Exceeded / Penalty active| RESP_429["429: Set auth_penalty_ttl cookie & Return <AuthRateLimitBanner />"]
    
    CHK_RL -->|Allowed| ROUTE_TYPE{"Target Route"}
    
    ROUTE_TYPE -->|Public / Auth APIs: /api/auth/*| AUTH_HANDLERS["Auth Handlers: /login, /refresh, /membership, /forgot-password"]
    ROUTE_TYPE -->|Guest Pages: /login, /membership| GUEST_PAGES["Guest Pages: Redirect to /dashboard if already authenticated"]
    ROUTE_TYPE -->|Protected: /dashboard/*| RBAC{"Edge RBAC: Verify JWT claims (role & status)"}
    
    RBAC -->|Status != ACTIVE| REDIR_INACTIVE["302 Redirect: /login?error=account_deactivated"]
    RBAC -->|Role Insufficient| REDIR_UNAUTH["302 Redirect: /dashboard (Unauthorized)"]
    RBAC -->|Authorized| DASH_ROUTES["Serve Dashboard Route (Member / Moderator / Admin)"]
    
    AUTH_HANDLERS --> DB_LAYER["PostgreSQL (Prisma ORM) & Upstash Redis"]
    DASH_ROUTES --> DB_LAYER
```

---

## 3. Security Technology Matrix

| Layer | Implementation | Details & Purpose |
|---|---|---|
| **Edge Gateway** | [`proxy.ts`](file:///home/bit-riser/project/neucc-v2.0/proxy.ts) (Next.js Middleware) | Pre-route security, IP extraction, route protection, and rate limiter enforcement. |
| **Rate Limiter** | `@upstash/ratelimit` + Upstash Redis | **Auth API:** Sliding window 10 requests / 5 min. **Penalty Box:** 5-minute hard IP block. |
| **Access Tokens** | `jose` (JWT) | Short-lived (15 minutes), signed with `HS256`, embeds `userId`, `role`, `status`, and session ID (`sid`). |
| **Refresh Tokens** | PostgreSQL (`RefreshToken`) | Long-lived cryptographically secure random sessions with strict sliding-window rotation and revocation. |
| **Session Blacklist** | Upstash Redis KV | Instant token and session revocation via `blacklist:sid:<sid>` and `blacklist:<token>` with remaining TTL. |
| **Password Hashing** | `bcryptjs` | Multi-round bcrypt hashing (10 rounds for standard/first-time login, 12 rounds for password recovery). |
| **Transport Security** | Secure Browser Cookies | `httpOnly: true`, `sameSite: "strict"`, and `secure: true` (in production) to prevent XSS and CSRF tampering. |
| **Audit Trails** | `logAuthEvent` | Centralized database event logger tracking `LOGIN`, `LOGOUT`, and `PASSWORD_RESET` with client IP and user agent. |

---

## 4. Auth & Security API Reference Summary

| Endpoint | Method | Rate Limit | Purpose |
|---|---|---|---|
| `/api/auth/login` | `POST` | 10 req / 5 min | Credential authentication, lockout check, and dual-token creation |
| `/api/auth/logout` | `POST` | General | Redis token blacklisting, DB session revocation, and cookie wipe |
| `/api/auth/refresh` | `POST` | General | Sliding-window refresh token rotation and new access token issuance |
| `/api/auth/google` | `GET` | General | Anti-CSRF state initialization and Google OAuth consent redirect |
| `/api/auth/callback/google` | `GET` | Exempt | Code exchange, user lookup, and authenticated session establishment |
| `/api/auth/membership/send-otp` | `POST` | 10 req / 5 min | Duplicate email check and 5-minute registration OTP delivery |
| `/api/auth/membership/verify-otp` | `POST` | 10 req / 5 min | 5-attempt brute-force protected verification and temporary JWT issue |
| `/api/auth/membership` | `POST` | 10 req / 5 min | Final registration validation, user creation, and session cleanup |
| `/api/auth/membership/expire-otp` | `POST` | General | On-demand cancellation and DB/cookie state cleanup |
| `/api/auth/forgot-password/send-otp` | `POST` | 10 req / 5 min | User lookup and 2-minute password reset OTP dispatch |
| `/api/auth/forgot-password/verify-otp` | `POST` | 10 req / 5 min | 5-attempt OTP verification and 5-minute reset window extension |
| `/api/auth/forgot-password/reset-password` | `POST` | 10 req / 5 min | Bcrypt password update, OTP clearance, and audit logging |
| `/api/auth/forgot-password/expire-otp` | `POST` | General | Reset session cancellation and cookie expiration |
| `/api/logs/sessions` | `GET` | General | Active session list with parsed device, OS, IP, and current session tag |
| `/api/logs/sessions` | `DELETE` | General | Remote single session termination or bulk logout of all other devices |
| `/api/logs/audit` | `GET` | General | Paginated audit logs with action filters (`LOGIN`, `LOGOUT`, `PASSWORD_RESET`) and scope (`me` or `all`) |
