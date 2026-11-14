# Module 2: User Management

A comprehensive technical reference and architecture map for the **User Management** subsystem of the Netrokona University Computer Club (NEUCC) portal.

---

## 1. Feature Documentation Index

Each sub-feature documentation file is structured with **visual Mermaid flowcharts (`flowchart TD`)** and **high-density At-a-Glance Decision Tables**:

| Document | Scope & Key Capabilities |
|---|---|
| [**01. User Directory, Search & Server Filtering**](./01-User-Directory-and-Filtering.md) | Server-side multi-parameter filtering, debounced search, role/status filters, dual-view (Desktop table + Mobile cards), and zero-CLS skeleton streaming. |
| [**02. Role Transitions & Account Status Lifecycle**](./02-Role-and-Status-Lifecycle.md) | RBAC hierarchy enforcement (`ADMIN`, `MODERATOR`, `MEMBER`), status transitions (`ACTIVE`, `PENDING`, `DEACTIVATED`, `CLOSED`), and instant session/token blacklisting upon deactivation. |
| [**03. Bulk User Operations & Administrative Deletion**](./03-Bulk-Actions-and-Deletion.md) | Multi-select toolbar, bulk status mutations, bulk deletion safeguards (self-deletion block, active leadership locks), and cascading session cleanup. |

---

## 2. System Architecture & Lifecycle Flow

```mermaid
flowchart TD
    REQ["Admin accesses /dashboard/users"] --> AUTH{"Edge Proxy & RBAC Check"}
    AUTH -->|Unauthorized / Non-Admin| REDIR["302 Redirect: /dashboard"]
    AUTH -->|Authorized: ADMIN| PARAMS["Resolve SearchParams: search, role, status, sortBy, sortOrder, page, limit"]
    
    PARAMS --> SUSPENSE["Suspense Boundary: Stream <UsersTableSkeleton />"]
    SUSPENSE --> DB_QUERY["Prisma: Query users with pagination & count total in parallel"]
    
    DB_QUERY --> RENDER["Render <UsersClientView />"]
    RENDER --> TOP_HDR["PageHeader with live total user count badge & Reset Filters"]
    
    RENDER --> ACTIONS{"Admin Action Selected"}
    
    ACTIONS -->|Filter / Sort / Search| UPDATE_URL["router.push('?search=...&role=...') ➔ Re-fetches with new params"]
    ACTIONS -->|Change Role| MODAL_ROLE["<RoleChangeModal /> ➔ POST /api/users/update (Enforce RBAC hierarchy)"]
    ACTIONS -->|Change Status| MODAL_STATUS["<StatusChangeModal /> ➔ POST /api/users/update ➔ Revoke Redis sessions if DEACTIVATED"]
    ACTIONS -->|Delete Single User| MODAL_DEL["<DeleteConfirmationModal /> ➔ DELETE /api/users/delete/admin"]
    ACTIONS -->|Select Multiple Users| BULK_BAR["Floating Bulk Actions Toolbar"]
    
    BULK_BAR -->|Bulk Status| API_BULK_STAT["PATCH /api/users/bulk/status ➔ Update status & blacklist sessions"]
    BULK_BAR -->|Bulk Delete| API_BULK_DEL["DELETE /api/users/bulk/delete ➔ Validate no self-deletion or active leaders"]
    
    MODAL_ROLE --> REFRESH["router.refresh() ➔ Toast Notification"]
    MODAL_STATUS --> REFRESH
    MODAL_DEL --> REFRESH
    API_BULK_STAT --> REFRESH
    API_BULK_DEL --> REFRESH
```

---

## 3. User Management Technology & Security Matrix

| Layer | Implementation | Details & Purpose |
|---|---|---|
| **Access Control (RBAC)** | `verifyRole(["ADMIN"])` | Only verified active club administrators can access user management endpoints and UI. |
| **Data Fetching** | `getAllUsers` in [`lib/services/users.ts`](file:///home/bit-riser/project/neucc-v2.0/lib/services/users.ts) | Server Component direct query utilizing Prisma ORM with case-insensitive `contains` search and strict pagination. |
| **Instant Revocation** | Upstash Redis Blacklist | Deactivating or deleting a user instantly blacklists active JWTs and session IDs (`blacklist:sid:<sid>`). |
| **Data Integrity Safeguards** | API Layer Constraints | Hard blocks against self-demotion, self-deletion, and deleting active committee presidents/leaders. |
| **User Interface** | Responsive Data Table + Mobile Cards | Desktop table with sticky controls and mobile card view with avatar generation fallback. |
| **Audit Trails** | `AuthLog` integration | Administrative actions (role changes, status updates, account deletions) are logged with IP and User Agent. |

---

## 4. User Management API Reference Summary

| Endpoint | Method | Allowed Roles | Purpose |
|---|---|---|---|
| `/api/users` | `GET` | `ADMIN` | Fetch paginated users with dynamic search, role, status, and sorting filters |
| `/api/users/update` | `POST` | `ADMIN` | Update an individual user's system role or account status with hierarchy validation |
| `/api/users/delete/admin` | `DELETE` | `ADMIN` | Permanently remove a single user, revoking tokens and cleaning up relational data |
| `/api/users/bulk/status` | `PATCH` | `ADMIN` | Bulk update account statuses for an array of selected user IDs |
| `/api/users/bulk/delete` | `DELETE` | `ADMIN` | Bulk delete selected users with safety checks forbidding self or leader deletion |
