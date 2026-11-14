# Feature 2: Post Allocation & Member Assignment / Replacement

---

## 1. Member Assignment & Post Management Flow

```mermaid
flowchart TD
    DASH["Admin views Committee in /dashboard/committees/[type]"] --> CARD_MENU{"Card Action on MemberCard"}
    
    CARD_MENU -->|Card is Vacant ➔ Assign Member| OPEN_ASSIGN["Open <AssignReplaceMemberModal mode='assign' />"]
    CARD_MENU -->|Card is Occupied ➔ Replace Member| OPEN_REPLACE["Open <AssignReplaceMemberModal mode='replace' />"]
    CARD_MENU -->|Card is Occupied ➔ Remove Member| CONFIRM_REMOVE["Open <DeleteConfirmationModal item='member' />"]
    CARD_MENU -->|Card is Vacant ➔ Delete Post| CONFIRM_DEL_POST["Open <DeleteConfirmationModal item='post' />"]
    
    OPEN_ASSIGN --> FETCH_AVAIL["GET /api/committees/member?committeeId=... ➔ Load active members not yet assigned"]
    OPEN_REPLACE --> FETCH_AVAIL
    
    FETCH_AVAIL --> SELECT_USER["Admin selects candidate member from searchable dropdown"]
    SELECT_USER --> SUBMIT_ASSIGN["POST /api/committees/member: { committeeId, postId, userId }"]
    
    SUBMIT_ASSIGN --> API_GATE{"API: verifyRole(['ADMIN'])"}
    API_GATE -->|Authorized| TX_ASSIGN["Prisma Transaction"]
    
    TX_ASSIGN --> CHK_MODE{"Is Mode 'replace' or 'assign'?"}
    CHK_MODE -->|Replace| UNLINK_OLD["Delete or deactivate previous UserPost link"]
    CHK_MODE -->|Assign| LINK_NEW["Create new UserPost record: { postId, userId, status: 'ACTIVE' }"]
    UNLINK_OLD --> LINK_NEW
    
    LINK_NEW --> SYNC_ROLE{"Does assigned post title confer elevated role?"}
    SYNC_ROLE -->|President / VP / GS| SET_ADMIN["UPDATE User SET role = 'ADMIN'"]
    SYNC_ROLE -->|Election Commissioner| SET_MOD["UPDATE User SET role = 'MODERATOR'"]
    SYNC_ROLE -->|General Post| NOOP_ROLE["Keep existing role"]
    
    SET_ADMIN --> PURGE_TAG["revalidateTag('committees', 'max')"]
    SET_MOD --> PURGE_TAG
    NOOP_ROLE --> PURGE_TAG
    
    CONFIRM_REMOVE --> SUBMIT_REMOVE["DELETE /api/committees/member?committeeId=...&postId=...&userId=..."]
    SUBMIT_REMOVE --> TX_REMOVE["Prisma Transaction: Remove UserPost link"]
    TX_REMOVE --> CHECK_REMAIN{"Does removed user hold any other active committee posts?"}
    CHECK_REMAIN -->|No| REVERT_MEMBER["UPDATE User SET role = 'MEMBER'"]
    CHECK_REMAIN -->|Yes| KEEP_USER_ROLE["Retain elevated role"]
    REVERT_MEMBER --> PURGE_TAG
    KEEP_USER_ROLE --> PURGE_TAG
    
    CONFIRM_DEL_POST --> SUBMIT_DEL_POST["DELETE /api/committees/post?postId=..."]
    SUBMIT_DEL_POST --> CHK_EMPTY{"Does post have assigned user_posts?"}
    CHK_EMPTY -->|Has assigned members| ERR_ASSIGNED["400 Bad Request: Assigned posts cannot be deleted. Unassign member first."]
    CHK_EMPTY -->|Vacant / Unassigned| DEL_POST_DB["Prisma: DELETE FROM Post WHERE postId = ..."]
    DEL_POST_DB --> PURGE_TAG
    
    PURGE_TAG --> CLIENT_SUCCESS["Client: toast.success() ➔ router.refresh()"]
```

---

## 2. At-a-Glance Decision & Role Sync Table

| Action | Target Condition | Prisma Action | System Role Result | Security Safeguard |
|---|---|---|---|---|
| **Assign Member** | Vacant post in active committee | `INSERT INTO UserPost (postId, userId, committeeId)` | If leadership post: Promoted to `ADMIN` | Member must have `status: 'ACTIVE'`. |
| **Replace Member** | Occupied post in active committee | Unassigns previous user, assigns new user | Previous user demoted if no other posts; new user promoted | Atomic transaction prevents orphaned posts or double assignments. |
| **Remove Member** | Occupied post | `DELETE FROM UserPost WHERE postId = ... AND userId = ...` | Reverts to `Role.MEMBER` if no other active posts | Post remains in committee as a "Vacant Position" with a dashed badge. |
| **Create Post** | Active committee session | `INSERT INTO Post (postTitle, committeeId, priority)` | Unassigned post created | Position starts vacant ready for member assignment. |
| **Delete Post** | Post must be **vacant** (`user_posts.length === 0`) | `DELETE FROM Post WHERE postId = ...` | None | **Strict safety block:** Posts with active member assignments cannot be deleted. |

---

## 3. Priority Ordering & Member Display

In both public and dashboard committee cards, posts are sorted by the `priority` integer:
1. `priority: 1` — President / Chief Election Commissioner
2. `priority: 2` — Vice-President / Senior Commissioner
3. `priority: 3` — General Secretary
4. `priority: 4+` — Assistant General Secretaries, Organizing Secretaries, and Executive Members

This guarantees that leadership hierarchy is consistently rendered across desktop and mobile screens.
