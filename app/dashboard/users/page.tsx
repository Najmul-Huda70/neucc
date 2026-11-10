import { Suspense } from "react";
import type { Metadata } from "next";
import { getDashboardUsers } from "@/lib/services/users";
import PageHeader from "@/components/dashboard/PageHeader";
import SearchInput from "@/components/ui/SearchInput";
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
  searchParams: Promise<{ search?: string }>;
};

export default async function UsersPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const initialSearch = resolvedParams.search || "";

  return (
    <div className="space-y-8">
      {/* Top Header with Back Path (Dashboard / Users), Title 'Users', and SearchInput */}
      <PageHeader
        title="Users"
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

      {/* Table Content with Suspense Loading Fallback */}
      <Suspense key={initialSearch} fallback={<UsersTableSkeleton />}>
        <AsyncUsersContent initialSearch={initialSearch} />
      </Suspense>
    </div>
  );
}

// Asynchronous Server Component fetching users from database directly
async function AsyncUsersContent({
  initialSearch,
}: {
  initialSearch: string;
}) {
  const users = await getDashboardUsers();

  return (
    <UsersClientView
      initialUsers={users}
      initialSearch={initialSearch}
    />
  );
}
