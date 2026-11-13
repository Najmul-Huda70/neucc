"use client";
import {
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";


interface UsersTableSkeletonProps {
  rowCount?: number;
}

export default function UsersTableSkeleton({
  rowCount = 6,
}: UsersTableSkeletonProps) {
  return (
    <div className="w-full space-y-4">
      {/* Desktop / Tablet Layout Skeleton */}
      <div className="hidden sm:block overflow-x-auto rounded-md border border-(--border-color) bg-(--card-bg)">
        <Table className="table-fixed">
          <colgroup>
            <col className="w-[35%]" />
            <col className="w-[33%]" />
            <col className="w-[12%]" />
            <col className="w-[12%]" />
            <col className="w-[8%]" />
          </colgroup>
          <TableHeader className="bg-(--stat-card-bg) text-(--text-secondary) border-b border-(--border-color)">
            <TableRow className="hover:bg-transparent">
              <TableHead className="p-3">
                <div className="flex items-center gap-1 font-semibold text-(--text-secondary)">
                  <span>Name</span>
                  <span className="text-[10px]">↕</span>
                </div>
              </TableHead>
              <TableHead className="p-3 font-semibold text-(--text-secondary)">
                Email
              </TableHead>
              <TableHead className="p-3 text-center font-semibold text-(--text-secondary)">
                Role
              </TableHead>
              <TableHead className="p-3 text-center font-semibold text-(--text-secondary)">
                Status
              </TableHead>
              <TableHead className="p-3 text-center font-semibold text-(--text-secondary)">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: rowCount }).map((_, index) => (
              <TableRow key={index} className="border-b border-(--border-color)">
                {/* Name, Avatar, userId & post */}
                <TableCell className="p-3">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-9 w-9 rounded-full shrink-0" />
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Skeleton className="h-3.5 w-24" />
                        <Skeleton className="h-4 w-12 rounded-md" />
                      </div>
                      <Skeleton className="h-2.5 w-32" />
                    </div>
                  </div>
                </TableCell>

                {/* Email Skeleton */}
                <TableCell className="p-3">
                  <Skeleton className="h-3.5 w-36" />
                </TableCell>

                {/* Role Skeleton */}
                <TableCell className="p-3 text-center">
                  <div className="flex justify-center">
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </div>
                </TableCell>

                {/* Status Skeleton */}
                <TableCell className="p-3 text-center">
                  <div className="flex justify-center">
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </div>
                </TableCell>

                {/* Actions Skeleton */}
                <TableCell className="p-3 text-center">
                  <div className="flex justify-center">
                    <Skeleton className="h-4 w-4 rounded" />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Stacked Layout Skeleton */}
      <div className="sm:hidden space-y-3">
        {/* Controls Bar Skeleton */}
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1">
            <Skeleton className="h-3.5 w-20" />
            <span className="text-[10px] text-(--text-secondary)">↕</span>
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-6 w-14 rounded-md" />
            <Skeleton className="h-6 w-16 rounded-md" />
          </div>
        </div>

        {/* Mobile Cards Skeleton */}
        {Array.from({ length: rowCount }).map((_, index) => (
          <div
            key={index}
            className="relative rounded-md border border-(--border-color) bg-(--card-bg) p-4 space-y-3"
          >
            {/* Top-right delete placeholder */}
            <div className="absolute top-3 right-3 p-1.5">
              <Skeleton className="w-4 h-4 rounded" />
            </div>

            {/* Profile Section (Center-aligned) */}
            <div className="flex flex-col items-center text-center space-y-2">
              <Skeleton className="h-12 w-12 rounded-full" />

              <div className="space-y-1.5 flex flex-col items-center w-full">
                {/* Row 1: Name */}
                <Skeleton className="h-4 w-28" />

                {/* Row 2: User ID badge */}
                <Skeleton className="h-4 w-16 rounded-md" />

                {/* Row 3: Email */}
                <Skeleton className="h-3 w-36" />
              </div>

              {/* Row 4: Assigned post or session */}
              <Skeleton className="h-2.5 w-24" />
            </div>

            {/* Role & Status Badges at bottom */}
            <div className="flex items-center justify-center gap-2 pt-1">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          </div>
        ))}
      </div>

      {/* Pagination Skeleton */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 pb-2 px-1 border-t border-(--border-color)">
        <Skeleton className="h-4 w-40 mx-auto sm:mx-0" />
        <div className="w-full sm:w-auto flex flex-col sm:flex-row items-center justify-center sm:justify-end gap-3 sm:gap-4">
          <Skeleton className="h-8 w-28 rounded-md" />
          <Skeleton className="h-8 w-32 rounded-md" />
        </div>
      </div>
    </div>
  );
}
