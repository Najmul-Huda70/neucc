"use client";

import { useState, useEffect, useTransition, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import UsersTable, { UserRow } from "./table/UsersTable";

interface UsersClientViewProps {
  initialUsers: UserRow[];
  totalCount: number;
  pageIndex: number; // 0-based index
  pageSize: number;
  totalPages: number;
  initialSearch?: string;
  initialRoles?: string[];
  initialStatuses?: string[];
  initialSortBy?: "name" | "email";
  initialSortOrder?: "asc" | "desc";
}

export default function UsersClientView({
  initialUsers,
  totalCount,
  pageIndex,
  pageSize,
  totalPages,
  initialSearch = "",
  initialRoles = [],
  initialStatuses = [],
  initialSortBy,
  initialSortOrder,
}: UsersClientViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [users, setUsers] = useState<UserRow[]>(initialUsers);

  // Sync state if initialUsers changes from server re-fetch
  useEffect(() => {
    setUsers(initialUsers);
  }, [initialUsers]);

  // Read current URL params or fall back to initial props
  const currentSearch = searchParams.get("search") ?? initialSearch;
  const currentRoleParam = searchParams.get("role");
  const currentRoles = currentRoleParam
    ? currentRoleParam.split(",").map((r) => r.trim()).filter(Boolean)
    : initialRoles;
  const currentStatusParam = searchParams.get("status");
  const currentStatuses = currentStatusParam
    ? currentStatusParam.split(",").map((s) => s.trim()).filter(Boolean)
    : initialStatuses;
  const currentSortBy = (searchParams.get("sortBy") as "name" | "email") ?? initialSortBy;
  const currentSortOrder = (searchParams.get("sortOrder") as "asc" | "desc") ?? initialSortOrder;

  // Helper to update URL params and trigger SSR re-fetch
  const updateUrl = useCallback(
    (updates: Record<string, string | number | undefined | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, val]) => {
        if (val === undefined || val === null || val === "") {
          params.delete(key);
        } else {
          params.set(key, String(val));
        }
      });
      startTransition(() => {
        router.push(`?${params.toString()}`, { scroll: false });
      });
    },
    [router, searchParams]
  );

  // Handlers for table controls
  const handleRolesChange = (newRoles: string[]) => {
    updateUrl({
      role: newRoles.length > 0 ? newRoles.join(",") : undefined,
      page: undefined,
    });
  };

  const handleStatusesChange = (newStatuses: string[]) => {
    updateUrl({
      status: newStatuses.length > 0 ? newStatuses.join(",") : undefined,
      page: undefined,
    });
  };

  const handleSortChange = (
    newSortBy?: "name" | "email",
    newSortOrder?: "asc" | "desc"
  ) => {
    updateUrl({
      sortBy: newSortBy || undefined,
      sortOrder: newSortOrder || undefined,
    });
  };

  const handlePaginationChange = (newPageIndex: number, newPageSize: number) => {
    const isPageSizeChanged = newPageSize !== pageSize;
    updateUrl({
      page: isPageSizeChanged ? 1 : newPageIndex + 1,
      limit: newPageSize,
    });
  };

  // Re-fetch data on mutation (role change, status change, delete)
  const handleRefresh = async () => {
    try {
      const res = await fetch(`/api/users?${searchParams.toString()}`);
      const json = await res.json();
      if (res.ok && json.success) {
        setUsers(json.data || []);
      }
    } catch (err) {
      console.error("Failed to re-fetch users:", err);
    }
    // Also re-trigger SSR component
    router.refresh();
  };

  return (
    <UsersTable
      users={users}
      totalCount={totalCount}
      pageIndex={pageIndex}
      pageSize={pageSize}
      totalPages={totalPages}
      search={currentSearch}
      roles={currentRoles}
      statuses={currentStatuses}
      sortBy={currentSortBy}
      sortOrder={currentSortOrder}
      isPending={isPending}
      onRolesChange={handleRolesChange}
      onStatusesChange={handleStatusesChange}
      onSortChange={handleSortChange}
      onPaginationChange={handlePaginationChange}
      onChanged={handleRefresh}
    />
  );
}
