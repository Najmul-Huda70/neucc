import { UsersTableSkeleton } from "@/components/dashboard/users";

export default function Loading() {
  return (
    <div className="space-y-8">
      <UsersTableSkeleton />
    </div>
  );
}
