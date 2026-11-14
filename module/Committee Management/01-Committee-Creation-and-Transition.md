# Feature 1: Committee Creation, Handover & Leader Promotion

---

## 1. Committee Creation & Leadership Handover Flow

```mermaid
flowchart TD
    ADMIN["Admin accesses /dashboard/committees/create"] --> FORM["Fill Form: Type (EXECUTIVE / ELECTION), Year, Post Title, Select Member"]
    
    FORM --> SUBMIT["Submit: POST /api/committees/create"]
    SUBMIT --> AUTH{"API Check: verifyRole(['ADMIN'])"}
    
    AUTH -->|Unauthorized| ERR_403["403 Forbidden"]
    AUTH -->|Authorized| VALIDATE{"Validate Inputs & Target User"}
    
    VALIDATE -->|Missing Fields or User Not Found| ERR_400["400 Bad Request: Missing required fields or user not active"]
    VALIDATE -->|Duplicate Year for Type| ERR_DUP["400 Bad Request: Committee for this year already exists"]
    
    VALIDATE -->|Valid| TX["Prisma Transaction (Atomic Handover)"]
    
    TX --> STEP_A["Find current ACTIVE committee of target type"]
    STEP_A --> STEP_B["Collect outgoing leadership userIds & emails"]
    
    STEP_B --> STEP_C["Update previous ACTIVE committee: SET status = 'CLOSED'"]
    
    STEP_C --> STEP_D{"For each outgoing leader: Does user hold other active leadership posts?"}
    STEP_D -->|No other posts| DEMOTE["UPDATE User SET role = 'MEMBER'"]
    STEP_D -->|Has other active posts| KEEP_ROLE["Retain existing elevated role"]
    
    DEMOTE --> STEP_E["Create new Committee record: { type, year, status: 'ACTIVE' }"]
    KEEP_ROLE --> STEP_E
    
    STEP_E --> STEP_F["Create Initial Leadership Post: { postTitle, priority: 1, committeeId }"]
    
    STEP_F --> STEP_G{"Target Committee Type?"}
    STEP_G -->|EXECUTIVE| PROMOTE_ADMIN["Promote selected member: UPDATE User SET role = 'ADMIN'"]
    STEP_G -->|ELECTION| PROMOTE_MOD["Promote selected member: UPDATE User SET role = 'MODERATOR'"]
    
    PROMOTE_ADMIN --> STEP_H["Create UserPost: Link user to new post (status: 'ACTIVE')"]
    PROMOTE_MOD --> STEP_H
    
    STEP_H --> TX_COMMIT["Commit Database Transaction"]
    
    TX_COMMIT --> EMAIL["Background: Send transition notification emails to outgoing leaders"]
    TX_COMMIT --> PURGE_CACHE["revalidateTag('committees', 'max') + revalidatePath()"]
    
    PURGE_CACHE --> RESP["201 Created: { message: 'New Committee created successfully' }"]
    RESP --> REDIR_UI["Client: toast.success() ➔ router.push('/dashboard/committees/[type]?year=...')"]
```

---

## 2. At-a-Glance Decision & Handover Rules Table

| Step / Action | Condition | Database Action | System Role Result | Notes |
|---|---|---|---|---|
| **Close Previous Committee** | Active committee exists for that type | `UPDATE Committee SET status = 'CLOSED'` | Preserves historical posts and members | Only 1 committee can be `ACTIVE` per type at any time. |
| **Demote Outgoing Leaders** | Outgoing leader has 0 other active committee posts | `UPDATE User SET role = 'MEMBER'` | Demoted from `ADMIN` to `MEMBER` | Prevents lingering admin privileges across academic sessions. |
| **Retain Outgoing Role** | Outgoing leader holds other active leadership positions | No role update | Role remains `ADMIN` or `MODERATOR` | Safe multi-committee governance. |
| **Create New Session** | Valid unique year | `INSERT INTO Committee (type, year, status: 'ACTIVE')` | New session created | Year must be 4 digits (e.g. 2026). |
| **Promote Incoming Leader** | `type === 'EXECUTIVE'` (e.g. President) | `UPDATE User SET role = 'ADMIN'` | Promoted to `ADMIN` | Automatically grants full administrative club portal access. |
| **Promote Election Leader** | `type === 'ELECTION'` (e.g. Chief Commissioner) | `UPDATE User SET role = 'MODERATOR'` | Promoted to `MODERATOR` | Grants moderation and oversight permissions. |
| **Link Leadership Post** | Initial post created (`priority: 1`) | `INSERT INTO UserPost (postId, userId, committeeId)` | Leadership assigned | Displayed at the top of the committee panel. |
| **Cache Invalidation** | Transaction committed | `revalidateTag("committees", "max")` | Cache purged on Edge | Instant update on live Vercel deployments. |

---

## 3. Email Notification & Audit Safeguards

1. **Mailer Trigger (`sendCommitteeClosedNotification`)**:
   - Outgoing leaders receive an automated email notifying them that their committee term has officially concluded and thanking them for their service.
2. **Crash-Resilient Background Dispatch**:
   - Email dispatch is wrapped in a detached promise `.catch()` to ensure email server hiccups never roll back or fail the database committee creation transaction.
.