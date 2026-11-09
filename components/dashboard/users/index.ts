// Barrel exports for @/components/dashboard/users

// Main Views & Tables
export { default as UsersClientView } from "./UsersClientView";
export { default as UsersTable } from "./UsersTable";
export type { UserRow } from "./UsersTable";
export { default as UsersTableSkeleton } from "./UsersTableSkeleton";

// Modals
export { default as CreateUserModal } from "./CreateUserModal";
export type { CommitteeOption, CommitteePost } from "./CreateUserModal";
export { default as RoleChangeModal } from "./RoleChangeModal";
export { default as StatusChangeModal } from "./StatusChangeModal";
export type { StatusType } from "./StatusChangeModal";
export { default as DeleteUserConfirmationModal } from "./DeleteUserConfirmationModal";

// Table Filters & Sub-components
export { default as ColumnFilterDropdown } from "./ColumnFilterDropdown";
export { default as UserRowItem, getPostTitles, UserAvatar, getUiAvatarUrl } from "./table/UserRowItem";
export { RoleBadge, StatusBadge } from "./table/UserBadges";
