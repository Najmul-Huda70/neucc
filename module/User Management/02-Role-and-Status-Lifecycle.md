# Feature 2: Role Transitions & Account Status Lifecycle

---

## 1. Role & Status Mutation Flow

```mermaid
flowchart TD
    ACTION["Admin triggers Action Menu on User Row"] --> SELECT_MODAL{"Action Selected"}
    
    SELECT_MODAL -->|Change Role| ROLE_MODAL["Open <RoleChangeModal />"]
    SELECT_MODAL -->|Change Status| STATUS_MODAL["Open <StatusChangeModal />"]
    
    ROLE_MODAL --> CHK_SELF_ROLE{"Is target user == current admin?"}
    CHK_SELF_ROLE -->|Yes| WARN_SELF["Disable submit: Admins cannot change their own role"]
    CHK_SELF_ROLE -->|No| SUBMIT_ROLE["Select new role: ADMIN / MODERATOR / MEMBER ➔ POST /api/users/update"]
    
    STATUS_MODAL --> CHK_SELF_STAT{"Is target user == current admin?"}
    CHK_SELF_STAT -->|Yes| WARN_STAT["Disable submit: Admins cannot deactivate their own account"]
    CHK_SELF_STAT -->|No| SUBMIT_STAT["Select status: ACTIVE / PENDING / DEACTIVATED / CLOSED ➔ POST /api/users/update"]
    
    SUBMIT_ROLE --> API_GATE{"/api/users/update: verifyRole(['ADMIN'])"}
    SUBMIT_STAT --> API_GATE
    
    API_GATE -->|Unauthorized| ERR_403["403 Forbidden"]
    API_GATE -->|Authorized| DB_FETCH["Query Target User & Current Admin in DB"]
    
    DB_FETCH --> VALIDATE{"Validate Mutation Safety"}
    VALIDATE -->|Target is President/Leader| ERR_LEADER["400: Active committee leaders must be replaced via Committee Module"]
    VALIDATE -->|Valid| DB_TX["Prisma Transaction: Update User record"]
    
    DB_TX --> CHECK_REVOKE{"Was status changed to DEACTIVATED or CLOSED?"}
    CHECK_REVOKE -->|No| AUDIT_LOG["Log 'USER_UPDATED' event in AuthLog"]
    CHECK_REVOKE -->|Yes| REDIS_KILL["Redis: Blacklist all active user sessions: blacklist:sid:<sid>"]
    
    REDIS_KILL --> DB_KILL["DB: Delete RefreshToken records for this userId"]
    DB_KILL --> AUDIT_LOG
    
    AUDIT_LOG --> RESP_OK["200 OK: { success: true, message: 'User updated successfully' }"]
    RESP_OK --> CLIENT_REFRESH["Client: toast.success() ➔ router.refresh()"]
```

---

## 2. At-a-Glance Decision & Permission Table

| Operation | Target Role / Status | Safety Condition | Database Action | Redis & Session Action | Result / UI Feedback |
|---|---|---|---|---|---|
| **Promote to Admin** | `role: ADMIN` | Admin caller != Target user | `UPDATE User SET role = 'ADMIN'` | None | Toast: "User promoted to Admin" |
| **Demote Admin** | `role: MEMBER` | Admin caller != Target user | `UPDATE User SET role = 'MEMBER'` | None | Toast: "User demoted to Member" |
| **Self Role Change** | Any role | Admin caller == Target user | **Blocked** (No-op) | None | Error: "You cannot change your own role" |
| **Activate Account** | `status: ACTIVE` | Account was PENDING / DEACTIVATED | `UPDATE User SET status = 'ACTIVE'` | None | User can log in immediately |
| **Deactivate Account** | `status: DEACTIVATED` | Admin caller != Target user | `UPDATE User SET status = 'DEACTIVATED'` | Blacklists token & revokes active sessions | Next request from user triggers `302 Redirect: /login?error=account_deactivated` |
| **Close Account** | `status: CLOSED` | Permanent termination | `UPDATE User SET status = 'CLOSED'` | Wipes all `RefreshToken` entries & blacklists tokens | User barred from authentication |

---

## 3. Real-Time Security Revocation Mechanism

When an administrative status change revokes an account:

1. **Database Session Revocation**:
   - All entries in the `RefreshToken` table matching `userId` are immediately removed via `prisma.refreshToken.deleteMany({ where: { userId } })`.
2. **Edge Proxy Blacklisting**:
   - The user's active session IDs (`sid`) are pushed to Upstash Redis with a TTL matching the maximum access token lifetime:
     `SET blacklist:sid:<sid> "revoked" EX 900`
   - Any in-flight requests bearing valid short-lived JWTs are intercepted at the Edge (`proxy.ts`) and instantly rejected without reaching internal API handlers.
