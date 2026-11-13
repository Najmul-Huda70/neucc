"use client";
import {
  Button,
  Checkbox,
  DataTablePagination,
  DeleteConfirmationModal,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Separator,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Trash2,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  Users,
  MoreHorizontal,
  Shield,
  UserCheck,
  X,
} from "lucide-react";
import {
  tableFeatures,
  useTable,
  createColumnHelper,
  rowPaginationFeature,
  rowSortingFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  rowSelectionFeature,
  flexRender,
  type PaginationState,
  type SortingState,
  type RowSelectionState,
} from "@tanstack/react-table";
import { UserBase, Role, Status } from "@/lib/types";
import ColumnFilterDropdown from "../ColumnFilterDropdown";
import UserRowItem, { getPostTitles, UserAvatar } from "./UserRowItem";
import { RoleBadge, StatusBadge } from "./UserBadges";
import StatusChangeModal, { StatusType } from "@/components/dashboard/users/StatusChangeModal";
import RoleChangeModal from "../RoleChangeModal";
import BulkDeleteConfirmationModal from "../BulkDeleteConfirmationModal";
import toast from "react-hot-toast";

export interface UserRow extends UserBase {
  posts?: { postId: string; postTitle: string }[];
  user_posts?: {
    postId: string;
    committeeId: string;
    post?: { postTitle: string };
    committee?: { year: string | number; type: string };
  }[];
}

interface UsersTableProps {
  users: UserRow[];
  totalCount?: number;
  pageIndex?: number; // 0-based
  pageSize?: number;
  totalPages?: number;
  search?: string;
  roles?: string[];
  statuses?: string[];
  sortBy?: "name" | "email";
  sortOrder?: "asc" | "desc";
  isPending?: boolean;
  onRolesChange?: (roles: string[]) => void;
  onStatusesChange?: (statuses: string[]) => void;
  onSortChange?: (sortBy?: "name" | "email", sortOrder?: "asc" | "desc") => void;
  onPaginationChange?: (pageIndex: number, pageSize: number) => void;
  onChanged: () => void;
}

const ROLE_OPTIONS = [
  { label: "Admin", value: "ADMIN" },
  { label: "Moderator", value: "MODERATOR" },
  { label: "Member", value: "MEMBER" },
];

const STATUS_OPTIONS = [
  { label: "Active", value: "ACTIVE" },
  { label: "Deactivated", value: "DEACTIVATED" },
  { label: "Closed", value: "CLOSED" },
];

const PAGE_SIZE_OPTIONS = [25, 50, 100];

// TanStack Table v9 Module-scope Features
const features = tableFeatures({
  rowPaginationFeature,
  rowSortingFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  rowSelectionFeature,
});

const helper = createColumnHelper<typeof features, UserRow>();

export default function UsersTable({
  users,
  totalCount = users.length,
  pageIndex = 0,
  pageSize = 25,
  totalPages = Math.max(1, Math.ceil(totalCount / pageSize)),
  search = "",
  roles = [],
  statuses = [],
  sortBy,
  sortOrder,
  isPending = false,
  onRolesChange,
  onStatusesChange,
  onSortChange,
  onPaginationChange,
  onChanged,
}: UsersTableProps) {
  const [busyId, setBusyId] = useState<string | null>(null);

  // Modals state
  const [roleChangeUser, setRoleChangeUser] = useState<UserRow | null>(null);
  const [statusChangeUser, setStatusChangeUser] = useState<UserRow | null>(null);
  const [deleteUserTarget, setDeleteUserTarget] = useState<UserRow | null>(null);

  // Row selection & Bulk operations state (Limit: max 100 users)
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [bulkLoading, setBulkLoading] = useState(false);
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);

  const selectedUserIds = useMemo(
    () => Object.keys(rowSelection).filter((id) => rowSelection[id]),
    [rowSelection]
  );
  const selectedCount = selectedUserIds.length;

  const handleRowSelectionChange = (
    updater: RowSelectionState | ((old: RowSelectionState) => RowSelectionState)
  ) => {
    setRowSelection((old) => {
      const next = typeof updater === "function" ? updater(old) : updater;
      const selectedKeys = Object.keys(next).filter((k) => next[k]);
      if (selectedKeys.length > 100) {
        toast.error("Maximum 100 users can be selected at a time.");
        const clamped: RowSelectionState = {};
        selectedKeys.slice(0, 100).forEach((k) => {
          clamped[k] = true;
        });
        return clamped;
      }
      return next;
    });
  };

  const handleBulkStatusChange = async (newStatus: Status) => {
    if (selectedCount === 0) return;
    if (selectedCount > 100) {
      toast.error("Cannot update more than 100 users at once.");
      return;
    }

    try {
      setBulkLoading(true);
      const res = await fetch("/api/users/bulk/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userIds: selectedUserIds,
          status: newStatus,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to update status.");
      }

      toast.success(
        data.message || `Updated ${selectedCount} user(s) to ${newStatus}.`
      );
      setRowSelection({});
      onChanged();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to update users status.";
      toast.error(msg);
    } finally {
      setBulkLoading(false);
    }
  };

  const patchUser = async (userId: string, patch: Record<string, unknown>) => {
    setBusyId(userId);
    try {
      const res = await fetch("/api/users/update", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ...patch }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Update failed.");
        return false;
      }
      onChanged();
      return true;
    } catch {
      toast.error("An error occurred while updating the user.");
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const handleRoleSubmit = async (payload: {
    role: Role;
    committeeId?: string;
    postMode?: "new" | "existing";
    existingPostId?: string;
    newPostTitle?: string;
    confirmRemovePost?: boolean;
  }) => {
    if (!roleChangeUser) return;
    const success = await patchUser(roleChangeUser.userId, payload);
    if (success) {
      toast.success("Role updated successfully!");
      setRoleChangeUser(null);
    }
  };

  const handleStatusConfirm = async (newStatus: StatusType) => {
    if (!statusChangeUser) return;
    const success = await patchUser(statusChangeUser.userId, { status: newStatus });
    if (success) {
      toast.success("Status updated successfully!");
      setStatusChangeUser(null);
    }
  };

  // Define Declarative TanStack Table Columns
  const columns = useMemo(
    () =>
      helper.columns([
        helper.display({
          id: "select",
          header: ({ table }) => (
            <div className="flex items-center justify-center">
              <Checkbox
                checked={table.getIsAllPageRowsSelected()}
                indeterminate={table.getIsSomePageRowsSelected()}
                onChange={table.getToggleAllPageRowsSelectedHandler()}
                aria-label="Select all on this page"
              />
            </div>
          ),
          cell: ({ row }) => (
            <div className="flex items-center justify-center">
              <Checkbox
                checked={row.getIsSelected()}
                disabled={!row.getCanSelect()}
                onChange={row.getToggleSelectedHandler()}
                aria-label={`Select ${row.original.name}`}
              />
            </div>
          ),
        }),
        helper.accessor("name", {
          id: "name",
          enableSorting: true,
          header: ({ column }) => (
            <button
              type="button"
              onClick={column.getToggleSortingHandler()}
              className="flex items-center gap-1 font-semibold hover:text-(--text-primary) cursor-pointer select-none transition-colors"
              title="Toggle Name Sort"
            >
              <span>Name</span>
              <span className="text-[10px]">
                {column.getIsSorted() === "asc" ? (
                  <ArrowUp size={13} className="text-(--btn-primary-bg)" />
                ) : column.getIsSorted() === "desc" ? (
                  <ArrowDown size={13} className="text-(--btn-primary-bg)" />
                ) : (
                  <ArrowUpDown size={13} className="opacity-40" />
                )}
              </span>
            </button>
          ),
          cell: ({ row }) => {
            const user = row.original;
            const postTitles = getPostTitles(user);
            return (
              <div className="flex items-center gap-3">
                <UserAvatar name={user.name} image={user.image} id={user.userId} />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-semibold text-(--text-primary)">
                      {user.name}
                    </span>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-md bg-(--stat-card-bg) text-(--text-secondary) border border-(--btn-secondary-border)">
                      {user.userId}
                    </span>
                  </div>
                  {postTitles ? (
                    <div className="text-[10px] font-normal text-(--text-secondary)">
                      {postTitles}
                    </div>
                  ) : user.session ? (
                    <div className="text-[10px] font-normal text-(--text-secondary)">
                      Session: {user.session}
                    </div>
                  ) : null}
                </div>
              </div>
            );
          },
        }),
        helper.accessor("email", {
          id: "email",
          enableSorting: true,
          header: ({ column }) => (
            <button
              type="button"
              onClick={column.getToggleSortingHandler()}
              className="flex items-center gap-1 font-semibold hover:text-(--text-primary) cursor-pointer select-none transition-colors"
              title="Toggle Email Sort"
            >
              <span>Email</span>
              <span className="text-[10px]">
                {column.getIsSorted() === "asc" ? (
                  <ArrowUp size={13} className="text-(--btn-primary-bg)" />
                ) : column.getIsSorted() === "desc" ? (
                  <ArrowDown size={13} className="text-(--btn-primary-bg)" />
                ) : (
                  <ArrowUpDown size={13} className="opacity-40" />
                )}
              </span>
            </button>
          ),
          cell: ({ row }) => (
            <span className="text-(--text-secondary) text-xs truncate block max-w-[280px]">
              {row.original.email}
            </span>
          ),
        }),
        helper.accessor("role", {
          id: "role",
          enableSorting: false,
          header: () => (
            <div className="flex justify-center">
              <ColumnFilterDropdown
                label="Role"
                options={ROLE_OPTIONS}
                selected={roles}
                onChange={(newRoles) => onRolesChange?.(newRoles)}
              />
            </div>
          ),
          cell: ({ row }) => (
            <div className="flex justify-center">
              <RoleBadge role={row.original.role} />
            </div>
          ),
        }),
        helper.accessor("status", {
          id: "status",
          enableSorting: false,
          header: () => (
            <div className="flex justify-center">
              <ColumnFilterDropdown
                label="Status"
                options={STATUS_OPTIONS}
                selected={statuses}
                onChange={(newStatuses) => onStatusesChange?.(newStatuses)}
              />
            </div>
          ),
          cell: ({ row }) => (
            <div className="flex justify-center">
              <StatusBadge status={row.original.status} />
            </div>
          ),
        }),
        helper.display({
          id: "actions",
          header: () => <span>Actions</span>,
          enableSorting: false,
          cell: ({ row }) => (
            <div className="flex justify-center">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 cursor-pointer"
                    disabled={busyId === row.original.userId}
                  >
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">Actions</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  <DropdownMenuItem
                    onClick={() => setRoleChangeUser(row.original)}
                    className="cursor-pointer"
                  >
                    <Shield className="mr-2 h-4 w-4 text-(--text-secondary)" />
                    Change Role
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setStatusChangeUser(row.original)}
                    className="cursor-pointer"
                  >
                    <UserCheck className="mr-2 h-4 w-4 text-(--text-secondary)" />
                    Change Status
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => setDeleteUserTarget(row.original)}
                    className="text-rose-600 focus:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete User
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ),
        }),
      ]),
    [roles, statuses, busyId, onRolesChange, onStatusesChange]
  );

  const sortingState = useMemo<SortingState>(() => {
    if (!sortBy) return [];
    return [{ id: sortBy, desc: sortOrder === "desc" }];
  }, [sortBy, sortOrder]);

  const paginationState = useMemo<PaginationState>(() => {
    return { pageIndex, pageSize };
  }, [pageIndex, pageSize]);

  // TanStack Table Instance
  const table = useTable({
    features,
    columns,
    data: users,
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
    enableRowSelection: true,
    getRowId: (row) => row.userId,
    rowCount: totalCount,
    state: {
      pagination: paginationState,
      sorting: sortingState,
      globalFilter: search,
      rowSelection,
    },
    onRowSelectionChange: handleRowSelectionChange,
    onPaginationChange: (updater) => {
      const next =
        typeof updater === "function" ? updater(paginationState) : updater;
      onPaginationChange?.(next.pageIndex, next.pageSize);
    },
    onSortingChange: (updater) => {
      const next =
        typeof updater === "function" ? updater(sortingState) : updater;
      if (next.length === 0) {
        onSortChange?.(undefined, undefined);
      } else {
        const item = next[0];
        onSortChange?.(
          item.id as "name" | "email",
          item.desc ? "desc" : "asc"
        );
      }
    },
  });

  const toggleSort = (colId: "name" | "email") => {
    if (sortBy !== colId) {
      onSortChange?.(colId, "asc");
    } else if (sortOrder === "asc") {
      onSortChange?.(colId, "desc");
    } else {
      onSortChange?.(undefined, undefined);
    }
  };

  return (
    <div className="space-y-4">
      {/* Desktop / Tablet Table Layout */}
      <div className="hidden sm:block overflow-x-auto rounded-md border border-(--border-color) bg-(--card-bg)">
        <Table className="table-fixed">
          <colgroup>
            <col className="w-[44px]" />
            <col className="w-[34%]" />
            <col className="w-[30%]" />
            <col className="w-[14%]" />
            <col className="w-[14%]" />
            <col className="w-[8%]" />
          </colgroup>
          <TableHeader className="bg-(--stat-card-bg) text-(--text-secondary) border-b border-(--border-color)">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent">
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className={`p-3 font-semibold text-(--text-secondary) ${
                      header.id === "select" ||
                      header.id === "role" ||
                      header.id === "status" ||
                      header.id === "actions"
                        ? "text-center"
                        : "text-left"
                    }`}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            <AnimatePresence initial={false}>
              {table.getRowModel().rows.map((row) => (
                <motion.tr
                  key={row.original.userId}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className={`border-b border-(--border-color) text-(--text-primary) transition-colors ${
                    row.getIsSelected()
                      ? "bg-(--btn-primary-bg)/10 hover:bg-(--btn-primary-bg)/15"
                      : "hover:bg-(--stat-card-bg)/30"
                  }`}
                >
                  {row.getAllCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={`p-3 ${
                        cell.column.id === "select" ||
                        cell.column.id === "role" ||
                        cell.column.id === "status" ||
                        cell.column.id === "actions"
                          ? "text-center"
                          : "text-left"
                      }`}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </motion.tr>
              ))}
            </AnimatePresence>
          </TableBody>
        </Table>
      </div>

      {/* Mobile Stacked Layout */}
      <div className="sm:hidden space-y-3">
        {/* Mobile Filter & Actions Bar */}
        <div className="flex items-center justify-between gap-2 px-3 py-2 bg-(--card-bg) border border-(--border-color) rounded-lg shadow-2xs">
          <div className="flex items-center gap-2">
            <Checkbox
              checked={table.getIsAllPageRowsSelected()}
              indeterminate={table.getIsSomePageRowsSelected()}
              onChange={table.getToggleAllPageRowsSelectedHandler()}
              aria-label="Select all on this page"
            />
            <span className="text-xs font-semibold text-(--text-primary) select-none">
              Select Page
            </span>
          </div>

          <div className="flex items-center gap-2">
            <ColumnFilterDropdown
              label="Role"
              options={ROLE_OPTIONS}
              selected={roles}
              onChange={(newRoles) => onRolesChange?.(newRoles)}
            />
            <Separator orientation="vertical" className="h-4 opacity-50" />
            <ColumnFilterDropdown
              label="Status"
              options={STATUS_OPTIONS}
              selected={statuses}
              onChange={(newStatuses) => onStatusesChange?.(newStatuses)}
            />
          </div>
        </div>

        {/* Mobile Sort Pills */}
        <div className="flex items-center justify-between gap-2 px-1 text-xs text-(--text-muted)">
          <span className="text-[11px] font-medium">Sort by:</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => toggleSort("name")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs font-medium cursor-pointer transition-colors ${
                sortBy === "name"
                  ? "border-(--btn-primary-bg) bg-(--btn-primary-bg)/10 text-(--btn-primary-bg)"
                  : "border-(--border-color) bg-(--card-bg) text-(--text-secondary) hover:text-(--text-primary)"
              }`}
            >
              <span>Name</span>
              <span className="text-[10px]">
                {sortBy === "name" ? (
                  sortOrder === "asc" ? "▲" : "▼"
                ) : (
                  "↕"
                )}
              </span>
            </button>
            <button
              type="button"
              onClick={() => toggleSort("email")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs font-medium cursor-pointer transition-colors ${
                sortBy === "email"
                  ? "border-(--btn-primary-bg) bg-(--btn-primary-bg)/10 text-(--btn-primary-bg)"
                  : "border-(--border-color) bg-(--card-bg) text-(--text-secondary) hover:text-(--text-primary)"
              }`}
            >
              <span>Email</span>
              <span className="text-[10px]">
                {sortBy === "email" ? (
                  sortOrder === "asc" ? "▲" : "▼"
                ) : (
                  "↕"
                )}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Cards using TanStack Table row model */}
        <AnimatePresence initial={false}>
          {table.getRowModel().rows.map((row) => (
            <UserRowItem
              key={row.original.userId}
              user={row.original}
              isBusy={busyId === row.original.userId}
              isSelected={row.getIsSelected()}
              onToggleSelect={row.getToggleSelectedHandler()}
              onRoleClick={() => setRoleChangeUser(row.original)}
              onStatusClick={() => setStatusChangeUser(row.original)}
              onDeleteClick={() => setDeleteUserTarget(row.original)}
            />
          ))}
        </AnimatePresence>
      </div>

  {/* Floating Bulk Action Bar */}
      <AnimatePresence>
        {selectedCount > 0 && (
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 bg-(--card-bg) border border-(--border-color) shadow-lg rounded-lg px-2 py-2 sm:px-4 sm:py-2.5 flex items-center justify-between sm:justify-start gap-1 sm:gap-3 ring-1 ring-black/10 backdrop-blur-md w-[calc(100%-1.5rem)] sm:w-auto max-w-lg"
          >
            {/* Selected Count Badge */}
            <div className="flex items-center gap-1 sm:gap-2 text-xs font-semibold text-(--text-primary) shrink-0">
              <span className="flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-(--btn-primary-bg) text-white text-[11px] font-bold">
                {selectedCount}
              </span>
              <span className="hidden sm:inline whitespace-nowrap">
                {selectedCount >= 100 ? (
                  <span className="text-amber-500 font-bold">Selected (100 Max)</span>
                ) : (
                  <span>Selected (max 100)</span>
                )}
              </span>
              {/* মোবাইল স্ক্রিনের জন্য ছোট আকারে selected টেক্সট ফিরিয়ে আনা হলো */}
              <span className="sm:hidden text-[11px] font-medium whitespace-nowrap text-(--text-secondary)">
                selected
              </span>
            </div>

            <Separator orientation="vertical" className="h-4 opacity-50 hidden sm:block" />

            <div className="flex items-center gap-1 sm:gap-2">
              {/* Change Status Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={bulkLoading}
                    className="text-xs font-semibold h-8 px-2 sm:px-3 cursor-pointer gap-1 sm:gap-1.5 shrink-0"
                  >
                    <UserCheck size={14} className="text-(--btn-primary-bg) shrink-0" />
                    <span className="hidden md:inline">Change Status</span>
                    <span className="md:hidden text-xs">Status</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="center" side="top" sideOffset={8} className="w-44">
                  <DropdownMenuItem
                    onClick={() => handleBulkStatusChange("ACTIVE")}
                    className="cursor-pointer"
                  >
                    <span className="h-2 w-2 rounded-full bg-emerald-500 mr-2" />
                    Set Active
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleBulkStatusChange("DEACTIVATED")}
                    className="cursor-pointer"
                  >
                    <span className="h-2 w-2 rounded-full bg-amber-500 mr-2" />
                    Set Deactivated
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleBulkStatusChange("CLOSED")}
                    className="cursor-pointer text-rose-600 focus:text-rose-600"
                  >
                    <span className="h-2 w-2 rounded-full bg-rose-500 mr-2" />
                    Set Closed
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Bulk Delete Button */}
              <Button
                variant="danger"
                size="sm"
                disabled={bulkLoading}
                onClick={() => setShowBulkDeleteModal(true)}
                className="text-xs font-semibold h-8 px-2 sm:px-3 cursor-pointer gap-1 sm:gap-1.5 shrink-0"
              >
                <Trash2 size={14} className="shrink-0" />
                <span>Delete</span>
              </Button>

              <Separator orientation="vertical" className="h-4 opacity-50" />

              {/* Clear Selection Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setRowSelection({})}
                disabled={bulkLoading}
                className="text-xs h-8 w-8 p-0 text-(--text-muted) hover:text-(--text-primary) cursor-pointer shrink-0 inline-flex items-center justify-center"
                title="Clear selection"
                aria-label="Clear selection"
              >
                <X size={15} />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Empty State */}
      {table.getRowModel().rows.length === 0 && (
        <Empty className="my-2">
          <EmptyMedia>
            <Users className="h-6 w-6" />
          </EmptyMedia>
          <EmptyHeader>
            <EmptyTitle>No users found</EmptyTitle>
            <EmptyDescription>
              No user matching your search or active filters was found in the database.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}

      {/* Pagination Bar */}
      <DataTablePagination
        pageIndex={pageIndex}
        pageSize={pageSize}
        totalCount={totalCount}
        totalPages={totalPages}
        pageSizeOptions={PAGE_SIZE_OPTIONS}
        isPending={isPending}
        itemLabel="users"
        onPageChange={(newPageIndex) =>
          onPaginationChange?.(newPageIndex, pageSize)
        }
        onPageSizeChange={(newPageSize) =>
          onPaginationChange?.(0, newPageSize)
        }
      />

      {/* Role Change Modal */}
      <RoleChangeModal
        isOpen={!!roleChangeUser}
        user={roleChangeUser}
        loading={busyId === roleChangeUser?.userId}
        onClose={() => setRoleChangeUser(null)}
        onSubmit={handleRoleSubmit}
      />

      {/* Status Change Dropdown Modal */}
      <StatusChangeModal
        isOpen={!!statusChangeUser}
        userName={statusChangeUser?.name || "User"}
        currentStatus={(statusChangeUser?.status as StatusType) || "ACTIVE"}
        onClose={() => setStatusChangeUser(null)}
        onConfirm={handleStatusConfirm}
      />

      {/* Delete User Confirmation Modal */}
      {deleteUserTarget && (
        <DeleteConfirmationModal
          isOpen={!!deleteUserTarget}
          onClose={() => setDeleteUserTarget(null)}
          itemTitle={deleteUserTarget.name}
          itemType="User"
          apiEndpoint={`/api/users/delete/admin?userId=${deleteUserTarget.userId}`}
          warningMessage="All committee post assignments and active sessions for this user will also be permanently removed."
          onSuccess={() => {
            setDeleteUserTarget(null);
            onChanged();
          }}
        />
      )}

      {/* Bulk Delete Confirmation Modal */}
      {showBulkDeleteModal && (
        <BulkDeleteConfirmationModal
          isOpen={showBulkDeleteModal}
          selectedUserIds={selectedUserIds}
          onClose={() => setShowBulkDeleteModal(false)}
          onSuccess={() => {
            setRowSelection({});
            onChanged();
          }}
        />
      )}
    </div>
  );
}
