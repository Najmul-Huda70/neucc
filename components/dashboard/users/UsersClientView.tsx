"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import Button from "@/components/ui/Button";
import SearchInput from "@/components/ui/SearchInput";
import PageHeader from "@/components/dashboard/PageHeader";
import UsersTable, { UserRow } from "@/components/dashboard/users/UsersTable";
import CreateUserModal from "@/components/dashboard/users/CreateUserModal";

interface UsersClientViewProps {
  initialUsers: UserRow[];
  initialSearch?: string;
}

export default function UsersClientView({
  initialUsers,
  initialSearch = "",
}: UsersClientViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [users, setUsers] = useState<UserRow[]>(initialUsers);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Sync state if initialUsers changes from server re-fetch
  useEffect(() => {
    setUsers(initialUsers);
  }, [initialUsers]);

  // Read URL query parameter for search
  const currentSearch = searchParams.get("search") ?? initialSearch;

  // Re-fetch data on mutation (create, role change, status change, delete)
  const handleRefresh = async () => {
    try {
      const res = await fetch("/api/users");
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

  // Filter users based on search query
  const filteredUsers = useMemo(() => {
    const query = currentSearch.trim().toLowerCase();
    if (!query) return users;

    return users.filter((u) => {
      const nameMatch = u.name ? u.name.toLowerCase().includes(query) : false;
      const emailMatch = u.email ? u.email.toLowerCase().includes(query) : false;
      const idMatch = u.userId ? u.userId.toLowerCase().includes(query) : false;
      const postMatch = u.user_posts?.some((up) =>
        up.post?.postTitle?.toLowerCase().includes(query)
      );
      return nameMatch || emailMatch || idMatch || postMatch;
    });
  }, [users, currentSearch]);

  return (
    <div className="space-y-8">
      {/* Top Header with Back Path (Dashboard / Users), Title 'Users', SearchInput & Add User Button */}
      <PageHeader
        title="Users"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Users" },
        ]}
        action={
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            {/* Standard SearchInput matching Event Header */}
            <SearchInput
              initialValue={currentSearch}
              placeholder="Search users..."
              paramName="search"
            />

            {/* Standard Button matching Event Header size */}
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => setIsModalOpen(true)}
              className="shrink-0"
            >
              <Plus size={16} /> Add User
            </Button>
          </div>
        }
      />

      {/* Directory Table */}
      <UsersTable users={filteredUsers} onChanged={handleRefresh} />

      {/* Create User Modal */}
      <CreateUserModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreated={handleRefresh}
      />
    </div>
  );
}
