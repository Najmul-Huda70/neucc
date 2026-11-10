"use client";

interface UsersTableSkeletonProps {
  rowCount?: number;
}

export default function UsersTableSkeleton({
  rowCount = 6,
}: UsersTableSkeletonProps) {
  return (
    <div className="w-full animate-pulse">
      {/* Desktop / Tablet Layout Skeleton */}
      <div className="hidden sm:block overflow-x-auto rounded-md border border-(--btn-secondary-border) bg-(--card-bg)">
        <table className="w-full text-left text-xs table-fixed">
          <colgroup>
            <col className="w-[35%]" />
            <col className="w-[33%]" />
            <col className="w-[12%]" />
            <col className="w-[12%]" />
            <col className="w-[8%]" />
          </colgroup>
          <thead className="bg-(--stat-card-bg) text-(--text-secondary) border-b border-(--btn-secondary-border)">
            <tr>
              <th className="p-3">
                <div className="flex items-center gap-1 font-semibold text-(--text-secondary)">
                  <span>Name</span>
                  <span className="text-[10px]">↕</span>
                </div>
              </th>
              <th className="p-3 font-semibold">Email</th>
              <th className="p-3 text-center">
                <div className="flex justify-center">
                  <span className="font-semibold">Role</span>
                </div>
              </th>
              <th className="p-3 text-center">
                <div className="flex justify-center">
                  <span className="font-semibold">Status</span>
                </div>
              </th>
              <th className="p-3 font-semibold text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rowCount }).map((_, index) => (
              <tr
                key={index}
                className="border-t border-(--btn-secondary-border)"
              >
                {/* Name, Avatar, userId & post */}
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    {/* UserAvatar Skeleton */}
                    <div className="h-9 w-9 rounded-full shrink-0 bg-(--border-color)/50" />
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <div className="h-3.5 w-24 rounded bg-(--border-color)/60" />
                        <div className="h-4 w-12 rounded-md bg-(--stat-card-bg) border border-(--btn-secondary-border)" />
                      </div>
                      <div className="h-2.5 w-32 rounded bg-(--border-color)/40" />
                    </div>
                  </div>
                </td>

                {/* Email Skeleton */}
                <td className="p-3">
                  <div className="h-3.5 w-36 rounded bg-(--border-color)/50" />
                </td>

                {/* Role Skeleton */}
                <td className="p-3 text-center">
                  <div className="flex justify-center">
                    <div className="h-5 w-16 rounded-full bg-(--border-color)/40" />
                  </div>
                </td>

                {/* Status Skeleton */}
                <td className="p-3 text-center">
                  <div className="flex justify-center">
                    <div className="h-5 w-16 rounded-full bg-(--border-color)/40" />
                  </div>
                </td>

                {/* Actions Skeleton */}
                <td className="p-3 text-center">
                  <div className="flex justify-center">
                    <div className="h-4 w-4 rounded bg-(--border-color)/40" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Layout Skeleton */}
      <div className="sm:hidden space-y-3">
        {/* Controls Bar Skeleton */}
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1">
            <div className="h-3.5 w-20 rounded bg-(--border-color)/50" />
            <span className="text-[10px] text-(--text-secondary)">↕</span>
          </div>
          <div className="flex gap-2">
            <div className="h-6 w-14 rounded-md bg-(--border-color)/40" />
            <div className="h-6 w-16 rounded-md bg-(--border-color)/40" />
          </div>
        </div>

        {/* Mobile Cards Skeleton */}
        {Array.from({ length: rowCount }).map((_, index) => (
          <div
            key={index}
            className="relative rounded-md border border-(--btn-secondary-border) bg-(--card-bg) p-4 space-y-3"
          >
            {/* Top-right delete placeholder */}
            <div className="absolute top-3 right-3 p-1.5">
              <div className="w-4 h-4 rounded bg-(--border-color)/40" />
            </div>

            {/* Profile Section (Center-aligned) */}
            <div className="flex flex-col items-center text-center space-y-2">
              {/* UserAvatar Skeleton */}
              <div className="h-12 w-12 rounded-full bg-(--border-color)/50" />

              <div className="space-y-1.5 flex flex-col items-center w-full">
                {/* Row 1: Name */}
                <div className="h-4 w-28 rounded bg-(--border-color)/60" />

                {/* Row 2: User ID badge */}
                <div className="h-4 w-16 rounded-md bg-(--stat-card-bg) border border-(--btn-secondary-border)" />

                {/* Row 3: Email */}
                <div className="h-3 w-36 rounded bg-(--border-color)/40" />
              </div>

              {/* Row 4: Assigned post or session */}
              <div className="h-2.5 w-24 rounded bg-(--border-color)/30" />
            </div>

            {/* Role & Status Badges at bottom */}
            <div className="flex items-center justify-center gap-2 pt-1">
              <div className="h-5 w-16 rounded-full bg-(--border-color)/40" />
              <div className="h-5 w-16 rounded-full bg-(--border-color)/40" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
