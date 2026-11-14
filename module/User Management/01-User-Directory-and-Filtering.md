# Feature 1: User Directory, Search & Server-Side Filtering

---

## 1. Directory Search, Filter & Pagination Flow

```mermaid
flowchart TD
    URL["Browser URL: /dashboard/users?search=...&role=...&status=...&page=..."] --> SSR["Server Component: UserManagementPage"]
    
    SSR --> RESOLVE["Resolve searchParams asynchronously"]
    RESOLVE --> S_KEY["Generate unique suspenseKey: `${search}-${role}-${status}-${sortBy}-${sortOrder}-${page}-${limit}`"]
    
    S_KEY --> SUSPENSE{"React Suspense Boundary"}
    SUSPENSE -->|Pending / Loading| SKELETON["Render <UsersTableSkeleton />: Top header, filter bar, and table rows"]
    
    SUSPENSE -->|Streamed / Ready| ASYNC_GRID["Execute AsyncUsersSection()"]
    
    ASYNC_GRID --> AUTH["verifyRole(['ADMIN'])"]
    AUTH -->|Unauthorized| REDIR["Redirect /dashboard"]
    
    AUTH -->|Authorized| SERVICE["lib/services/users.ts: getAllUsers()"]
    SERVICE --> PRISMA_WHERE["Build Prisma where clause: (name OR email OR userId) AND role AND status"]
    SERVICE --> PRISMA_EXEC["Run prisma.user.findMany() and prisma.user.count() in parallel"]
    
    PRISMA_EXEC --> CLIENT_VIEW["Render <UsersClientView />"]
    CLIENT_VIEW --> DESKTOP_VIEW["Screen >= md: Render <UsersTable /> (Full interactive table)"]
    CLIENT_VIEW --> MOBILE_VIEW["Screen < md: Render <UserRowItem isMobile={true} /> (Card layout)"]
    
    CLIENT_VIEW --> INTERACT{"Admin interacts with controls"}
    INTERACT -->|Type in SearchInput| DEBOUNCE["Debounced query (300ms) ➔ router.push('?search=...')"]
    INTERACT -->|Select Role / Status filter| CHG_FILTER["Update filter state ➔ Reset page=1 ➔ router.push()"]
    INTERACT -->|Click Column Header| SORT_CHG["Toggle sortBy / sortOrder (asc <-> desc) ➔ router.push()"]
    INTERACT -->|Change Pagination| PAGE_CHG["Select next page / pageSize ➔ router.push()"]
    INTERACT -->|Click Reset Button| RESET_ALL["router.push('/dashboard/users') ➔ Clean all params"]
```

---

## 2. At-a-Glance Decision & Query Logic Table

| Parameter | Type / Format | Allowed Values | Default | Prisma Database Query Logic |
|---|---|---|---|---|
| `search` | String | Any text | `""` (Empty) | `OR: [{ name: { contains: search, mode: "insensitive" } }, { email: { contains: search, mode: "insensitive" } }, { userId: { contains: search, mode: "insensitive" } }]` |
| `role` | Comma-separated | `ADMIN`, `MODERATOR`, `MEMBER` | All roles | `role: { in: rolesArray }` |
| `status` | Comma-separated | `ACTIVE`, `PENDING`, `DEACTIVATED`, `CLOSED` | All statuses | `status: { in: statusArray }` |
| `sortBy` | Enum string | `name`, `email`, `role`, `status`, `createdAt` | `createdAt` | `orderBy: { [sortBy]: sortOrder }` |
| `sortOrder` | Enum string | `asc`, `desc` | `desc` | Sort direction applied to target column |
| `page` | Positive integer | `1`, `2`, `3` ... | `1` | `skip: (page - 1) * limit` |
| `limit` / `pageSize` | Positive integer | `10`, `20`, `50`, `100` | `10` | `take: limit` |

---

## 3. Dual-View Responsive Layout Architecture

To provide an optimal experience across all device form factors without layout shifts:

1. **Desktop View (`md:block`)**:
   - High-density table featuring checkboxes for batch selection, custom role badges, account status indicators, last active timestamp, session count, and action dropdown menu (`MoreHorizontal`).
2. **Mobile View (`md:hidden`)**:
   - Card-based view where each user is presented as a distinct elevated card.
   - Includes user avatar fallback generation (`https://api.dicebear.com/7.x/initials/svg?seed=...`), quick status badge, and touch-optimized action buttons.
3. **Skeleton Loading (`UsersTableSkeleton`)**:
   - Matches the exact height and layout of the real table, including breadcrumbs, title with animated count pill, filter controls, and row placeholders to eliminate Cumulative Layout Shift (CLS).
