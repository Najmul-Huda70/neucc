import React from "react";
import { YearPaginationSkeleton } from "@/components/ui";

function MemberCardSkeleton() {
  return (
    <div className="flex flex-col w-full max-w-xs h-[360px] mx-auto overflow-hidden rounded-lg border border-(--border-color) bg-(--card-bg) shadow-2xs">
      {/* 1. Image Container Skeleton (Matching MemberCard image container) */}
      <div className="relative flex-1 min-h-0 w-full overflow-hidden bg-(--stat-card-bg) flex items-center justify-center">
        <div className="h-20 w-20 rounded-full bg-(--card-bg)/70 border border-(--border-color)/60" />
      </div>

      {/* 2. Footer Details Skeleton (Matching MemberCard bottom section) */}
      <div className="shrink-0 flex flex-col items-center justify-center p-4 text-center border-t border-(--border-color)/50 bg-(--card-bg) space-y-2">
        {/* Name Skeleton */}
        <div className="h-4.5 w-36 rounded-md bg-(--border-color)/60" />

        {/* Post Title Badge Skeleton */}
        <div className="h-5 w-28 rounded-full bg-(--border-color)/40" />

        {/* Divider Line */}
        <div className="my-1.5 h-px w-3/4 bg-(--border-color)/40" />

        {/* Session Skeleton */}
        <div className="h-3.5 w-24 rounded bg-(--border-color)/30" />
      </div>
    </div>
  );
}

export function MemberCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-4 animate-pulse">
      {Array.from({ length: 8 }).map((_, i) => (
        <MemberCardSkeleton key={i} />
      ))}
    </div>
  );
}

export default function CommitteePageSkeleton() {
  return (
    <div className="space-y-8">
      {/* 1. Year Pagination Bar Skeleton (Prev + Year Pills + Next) */}
      <YearPaginationSkeleton />

      {/* 2. Responsive Member Cards Grid Skeleton (4 cols on lg, 3 on md, 2 on sm, 1 on xs) */}
      <MemberCardsSkeleton />
    </div>
  );
}

export { CommitteePageSkeleton };
