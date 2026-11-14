# Module 3: Committee Management

A comprehensive technical reference and architecture map for the **Committee Management** subsystem of the Netrokona University Computer Club (NEUCC) portal.

---

## 1. Feature Documentation Index

Each sub-feature documentation file is structured with **visual Mermaid flowcharts (`flowchart TD`)** and **high-density At-a-Glance Decision Tables**:

| Document | Scope & Key Capabilities |
|---|---|
| [**01. Committee Creation, Handover & Leader Promotion**](./01-Committee-Creation-and-Transition.md) | Atomic session handovers, closing outgoing committees, demoting previous executive leaders to `MEMBER`, creating initial leadership posts (President/Commissioner), promoting incoming leaders to `ADMIN`, and sending email notifications. |
| [**02. Post Allocation & Member Assignment / Replacement**](./02-Post-and-Member-Management.md) | Dynamic committee post creation, member assignment and replacement modals, priority-based ordering, unassigned post deletion safeguards, and automatic system role synchronization. |
| [**03. 10-Year Chunk Pagination, Edge Caching & Performance Architecture**](./03-Public-and-Dashboard-Performance.md) | Vercel Data Cache (`unstable_cache` with tags), 10-year chunk windowing, parallel query dispatch, zero-CLS layout containers, optimistic year transitions, and 90+ Lighthouse Performance optimization. |

---

## 2. System Architecture & Dual Committee Flow

```mermaid
flowchart TD
    REQ["User or Admin requests Committee Page: /committees/[type] or /dashboard/committees/[type]"] --> RESOLVE_TYPE{"Resolve Type: 'executive' vs 'election'"}
    
    RESOLVE_TYPE -->|Type != executive OR election| NOT_FOUND["404 Not Found"]
    RESOLVE_TYPE -->|Type == 'executive'| EXEC_FLOW["Committee Type: EXECUTIVE"]
    RESOLVE_TYPE -->|Type == 'election'| ELEC_FLOW["Committee Type: ELECTION"]
    
    EXEC_FLOW --> PARALLEL["Parallel Edge Fetch: getCachedCommitteeYears() + getCachedPublicCommittees(page, 10)"]
    ELEC_FLOW --> PARALLEL
    
    PARALLEL --> TARGET_YEAR{"Determine targetYear from searchParams.year or default to latest year"}
    TARGET_YEAR --> CHUNK_CALC["Calculate 10-year chunk page: Math.floor(yearIndex / 10) + 1"]
    
    CHUNK_CALC --> RENDER_ROUTE{"Target Area"}
    
    RENDER_ROUTE -->|Public Route: /committees/[type]| PUB_PAGE["Public <CommitteePageContent />"]
    RENDER_ROUTE -->|Dashboard Route: /dashboard/committees/[type]| DASH_PAGE["Admin <DashboardCommitteeContent />"]
    
    PUB_PAGE --> PUB_UI["Render Static Header + <YearPagination /> + Priority-Sorted <MemberCard /> Grid"]
    DASH_PAGE --> DASH_UI["Render <PageHeader /> with total count badge + <YearPagination /> + Admin <MemberCard /> with 3-dot dropdown"]
    
    DASH_UI --> ADMIN_ACTIONS{"Admin Mutations"}
    ADMIN_ACTIONS -->|Create New Session| CREATE_COMM["/dashboard/committees/create ➔ Atomic Handover Transaction"]
    ADMIN_ACTIONS -->|Assign / Replace Member| ASSIGN_MEM["<AssignReplaceMemberModal /> ➔ POST /api/committees/member"]
    ADMIN_ACTIONS -->|Remove Member| DEL_MEM["DELETE /api/committees/member ➔ Revert role to MEMBER"]
    ADMIN_ACTIONS -->|Create / Delete Post| POST_MGMT["POST/DELETE /api/committees/post"]
    
    CREATE_COMM --> PURGE_CACHE["revalidateTag('committees', 'max') + revalidatePath()"]
    ASSIGN_MEM --> PURGE_CACHE
    DEL_MEM --> PURGE_CACHE
    POST_MGMT --> PURGE_CACHE
    
    PURGE_CACHE --> NEXT_REQ["Next Request: Delivers fresh Edge-cached data in < 10ms"]
```

---

## 3. Committee Architecture & Performance Matrix

| Component | Implementation | Details & Purpose |
|---|---|---|
| **Dual Committee Isolation** | `CommitteeType` (`EXECUTIVE`, `ELECTION`) | Completely separates executive club governance from election commission panels. |
| **Atomic Session Transition** | Prisma Interactive Transaction | Ensures safe leadership handover: previous session closed, outgoing leaders demoted, new committee opened, and incoming leader promoted atomically. |
| **Automated RBAC Sync** | `UserPost` and `User.role` | Assigning a member as President promotes them to `ADMIN`. Removing them automatically reverts their role to `MEMBER` if they hold no other active posts. |
| **Edge Data Caching** | Next.js `unstable_cache` | 1-hour Vercel Data Cache tagged with `["committees"]`. All public and dashboard views respond in **< 10ms** upon cache hit. |
| **10-Year Chunk Pagination** | [`YearPagination.tsx`](file:///home/bit-riser/project/neucc-v2.0/components/ui/YearPagination.tsx) | Slices multi-decade club history into 10-year accessible navigation windows with zero query overload. |
| **Optimistic Year Switch** | Local React State + `useTransition` | Switching years highlights buttons in **0ms** and streams card skeletons without flickering headers. |
| **Image & LCP Optimization** | Next.js `<Image fill priority />` | Preloads above-the-fold member cards with fixed aspect ratios to achieve zero Cumulative Layout Shift (CLS). |

---

## 4. Committee API Reference Summary

| Endpoint | Method | Allowed Roles | Purpose |
|---|---|---|---|
| `/api/committees` | `GET` | Public / Admin | Retrieve committee sessions by type and active status |
| `/api/committees/create` | `POST` | `ADMIN` | Create a new committee session, close old active session, and promote leader |
| `/api/committees/member` | `GET` | `ADMIN` | Fetch active club members available for assignment to a committee post |
| `/api/committees/member` | `POST` | `ADMIN` | Assign or replace a member in a committee post and synchronize system roles |
| `/api/committees/member` | `DELETE` | `ADMIN` | Remove a member from a post, unassign post, and revert system role to `MEMBER` |
| `/api/committees/post` | `GET` | `ADMIN` | Retrieve vacant / unassigned posts for a given committee ID |
| `/api/committees/post` | `POST` | `ADMIN` | Create an unassigned post with custom designation and priority |
| `/api/committees/post` | `DELETE` | `ADMIN` | Safely delete an unassigned post (rejects deletion if member is assigned) |
