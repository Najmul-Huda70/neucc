# Feature 3: Bulk User Operations & Administrative Deletion

---

## 1. Bulk Operations & Deletion Pipeline Flow

```mermaid
flowchart TD
    SEL["Admin selects 1 or more user checkboxes in <UsersTable />"] --> TOOLBAR["Show Floating Bulk Actions Toolbar: 'X users selected'"]
    
    TOOLBAR --> ACTION_CHOICE{"Admin chooses bulk action"}
    
    ACTION_CHOICE -->|Bulk Status: Activate| CONFIRM_STAT["Confirm bulk activation"]
    ACTION_CHOICE -->|Bulk Status: Deactivate| CONFIRM_DEACT["Confirm bulk deactivation"]
    ACTION_CHOICE -->|Bulk Delete| MODAL_DEL["Open <DeleteConfirmationModal /> with list of affected users"]
    
    CONFIRM_STAT --> CALL_BULK_STAT["PATCH /api/users/bulk/status: { userIds: [...], status: 'ACTIVE' }"]
    CONFIRM_DEACT --> CALL_BULK_STAT_DEACT["PATCH /api/users/bulk/status: { userIds: [...], status: 'DEACTIVATED' }"]
    MODAL_DEL --> CALL_BULK_DEL["DELETE /api/users/bulk/delete: { userIds: [...] }"]
    
    CALL_BULK_STAT --> API_CHECK{"API: verifyRole(['ADMIN'])"}
    CALL_BULK_STAT_DEACT --> API_CHECK
    CALL_BULK_DEL --> API_CHECK
    
    API_CHECK -->|Unauthorized| ERR_403["403 Forbidden"]
    API_CHECK -->|Authorized| SAFETY{"Execute Safeguard Checks"}
    
    SAFETY --> CHK_SELF{"Are caller's own userIds in the selection?"}
    CHK_SELF -->|Yes: For Deletion/Deactivation| ERR_SELF["400 Bad Request: Cannot deactivate or delete your own account"]
    
    SAFETY --> CHK_LEADER{"Are any selected users active Committee Presidents/Leaders?"}
    CHK_LEADER -->|Yes| ERR_LEADER["400 Bad Request: Cannot delete active committee leaders. Reassign them first."]
    
    SAFETY -->|Passed| EXEC_TX["Execute Prisma Database Transaction"]
    
    EXEC_TX -->|Bulk Status| DB_STAT["UPDATE User SET status = targetStatus WHERE userId IN (userIds)"]
    EXEC_TX -->|Bulk Delete| DB_DEL["DELETE User WHERE userId IN (userIds) with CASCADE cleanup"]
    
    DB_STAT --> REVOKE{"If Deactivated: Blacklist sessions in Redis & wipe RefreshTokens"}
    DB_DEL --> REVOKE
    
    REVOKE --> AUDIT["Record 'BULK_ACTION' in AuthLog"]
    AUDIT --> RESP_OK["200 OK: { success: true, count: N }"]
    RESP_OK --> TOAST["Client: toast.success() ➔ clearSelection() ➔ router.refresh()"]
```

---

## 2. At-a-Glance Decision & Safeguards Table

| Safeguard / Operation | Condition | Enforcement Layer | Behavior if Triggered |
|---|---|---|---|
| **Self-Deletion Lock** | Caller `userId` in `userIds` array | `/api/users/delete/admin` & `/api/users/bulk/delete` | Request rejected with `400 Bad Request`. Administrator cannot accidentally delete themselves. |
| **Active Leadership Protection** | Target user has active `UserPost` in an active `Committee` | Database query on `UserPost` relations | Deletion blocked. Prevents breaking committee panel hierarchies and public governance data. |
| **Single-User Admin Deletion** | Caller is verified `ADMIN` | `/api/users/delete/admin?userId=...` | Deletes user, cascades relational records, and invalidates session. |
| **Bulk Status Mutation** | Array of up to 100 `userIds` | `/api/users/bulk/status` | Batch updates status in a single database round-trip. |
| **Cascading Relational Cleanup** | User deletion confirmed | Prisma Schema Foreign Key cascades | Automatically cleans up `RefreshToken`, temporary verification tokens, and unassigns non-critical posts. |
| **Session Blacklisting** | Account deactivated or deleted | Upstash Redis KV | Adds session IDs to Redis blacklist so active JWT cookies are immediately dead at the Edge. |

---

## 3. Bulk Toolbar UI Integration

The bulk selection state is managed through React local state in [`UsersClientView.tsx`](file:///home/bit-riser/project/neucc-v2.0/components/dashboard/users/UsersClientView.tsx):
- **Header Checkbox**: Toggles selection of all visible users on the current page (`allSelected` vs `indeterminate`).
- **Floating Pill Toolbar**: Appears fixed at the bottom center of the viewport whenever `selectedUserIds.length > 0`.
- **Deselection on Page Change**: Changing filters, sorting, or pagination automatically clears selected IDs to avoid cross-page accidental bulk mutations.
