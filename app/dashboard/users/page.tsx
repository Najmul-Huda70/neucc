import {
  SearchInput,
} from "@/components/ui";
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { getDashboardUsers } from "@/lib/services/users";
import PageHeader from "@/components/dashboard/PageHeader";
import { UsersTableSkeleton, UsersClientView } from "@/components/dashboard/users";

// SEO Friendly Metadata
export const metadata: Metadata = {
  title: "Users | NEUCC Dashboard",
  description: "User & Member Directory, Role Management, and Access Control.",
};

// Force Dynamic SSR execution
export const dynamic = "force-dynamic";
export const revalidate = 0;

type PageProps = {
  searchParams: Promise<{
    search?: string;
    role?: string;
    status?: string;
    sortBy?: string;
    sortOrder?: string;
    page?: string;
    limit?: string;
  }>;
};

export default async function UsersPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const initialSearch = resolvedParams.search || "";
  const role = resolvedParams.role;
  const status = resolvedParams.status;
  const sortBy = (resolvedParams.sortBy as "name" | "email") || undefined;
  const sortOrder = (resolvedParams.sortOrder as "asc" | "desc") || undefined;
  const page = resolvedParams.page ? parseInt(resolvedParams.page, 10) : 1;
  const limit = resolvedParams.limit ? parseInt(resolvedParams.limit, 10) : 25;

  const roles = role ? role.split(",").map((r) => r.trim()).filter(Boolean) : [];
  const statuses = status ? status.split(",").map((s) => s.trim()).filter(Boolean) : [];

  const suspenseKey = `${initialSearch}-${role || ""}-${status || ""}-${sortBy || ""}-${sortOrder || ""}-${page}-${limit}`;

  return (
    <Suspense
      key={suspenseKey}
      fallback={
        <div className="space-y-6">
          <PageHeader
            title={
              <span className="inline-flex items-center gap-2.5">
                <span>Users</span>
                <span className="inline-flex items-center justify-center px-2.5 py-0.5 text-xs sm:text-sm font-semibold rounded-full bg-(--stat-card-bg) text-(--text-secondary) border border-(--border-color) shadow-2xs animate-pulse min-w-[2rem] h-6" />
                <Link
                  href="/dashboard/users"
                  className="p-1.5 rounded-md text-(--text-muted) hover:text-(--text-primary) hover:bg-(--stat-card-bg) transition-colors inline-flex items-center justify-center"
                  title="Reset search, sorting, and filters"
                  aria-label="Reset search, sorting, and filters"
                >
                  <RotateCcw size={16} />
                </Link>
              </span>
            }
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Users" },
            ]}
            action={
              <SearchInput
                initialValue={initialSearch}
                placeholder="Search users..."
                paramName="search"
              />
            }
          />
          <UsersTableSkeleton />
        </div>
      }
    >
      <AsyncUsersContent
        initialSearch={initialSearch}
        roles={roles}
        statuses={statuses}
        sortBy={sortBy}
        sortOrder={sortOrder}
        page={page}
        limit={limit}
      />
    </Suspense>
  );
}

// Asynchronous Server Component fetching users from database directly
async function AsyncUsersContent({
  initialSearch,
  roles,
  statuses,
  sortBy,
  sortOrder,
  page,
  limit,
}: {
  initialSearch: string;
  roles: string[];
  statuses: string[];
  sortBy?: "name" | "email";
  sortOrder?: "asc" | "desc";
  page: number;
  limit: number;
}) {
  const result = await getDashboardUsers({
    search: initialSearch,
    roles,
    statuses,
    sortBy,
    sortOrder,
    page,
    pageSize: limit,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2.5">
            <span>Users</span>
            <span className="inline-flex items-center justify-center px-2.5 py-0.5 text-xs sm:text-sm font-semibold rounded-full bg-(--stat-card-bg) text-(--text-secondary) border border-(--border-color) shadow-2xs">
              {result.total}
            </span>
            <Link
              href="/dashboard/users"
              className="p-1.5 rounded-md text-(--text-muted) hover:text-(--text-primary) hover:bg-(--stat-card-bg) transition-colors inline-flex items-center justify-center"
              title="Reset search, sorting, and filters"
              aria-label="Reset search, sorting, and filters"
            >
              <RotateCcw size={16} />
            </Link>
          </span>
        }
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Users" },
        ]}
        action={
          <SearchInput
            initialValue={initialSearch}
            placeholder="Search users..."
            paramName="search"
          />
        }
      />

      <UsersClientView
        initialUsers={result.users}
        totalCount={result.total}
        pageIndex={(result.page || 1) - 1}
        pageSize={result.pageSize || 25}
        totalPages={result.totalPages || 1}
        initialSearch={initialSearch}
        initialRoles={roles}
        initialStatuses={statuses}
        initialSortBy={sortBy}
        initialSortOrder={sortOrder}
      />
    </div>
  );
}
