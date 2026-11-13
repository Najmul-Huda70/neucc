"use client";
import {
  Button,
  Empty,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
  MemberCard,
} from "@/components/ui";

import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Users } from "lucide-react";
import { getPublicCommittees } from "@/lib/services/committees";
import { Post } from "@/lib/types";

interface CommitteePageContentProps {
  committeeType: "EXECUTIVE" | "ELECTION";
  initialCommittees: Awaited<ReturnType<typeof getPublicCommittees>>;
  initialYear?: string;
}

export default function CommitteePageContent({
  committeeType,
  initialCommittees,
  initialYear = "",
}: CommitteePageContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentYearParam = searchParams.get("year") || initialYear;

  // 1. Filter committees of the selected type
  const typeCommittees = initialCommittees.filter(
    (c) => String(c.type).toUpperCase() === committeeType
  );

  // 2. Extract available years sorted descending
  const availableYears = Array.from(
    new Set(typeCommittees.map((c) => String(c.year)))
  ).sort((a, b) => Number(b) - Number(a));

  // 3. Determine active year
  const activeYear =
    availableYears.includes(currentYearParam) || availableYears.length === 0
      ? currentYearParam || availableYears[0] || ""
      : availableYears[0];

  const handleYearChange = (year: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (year) {
      params.set("year", year);
    } else {
      params.delete("year");
    }
    router.push(`?${params.toString()}`, { scroll: false });
  };

  const handlePrevYear = () => {
    const currentIndex = availableYears.indexOf(activeYear);
    if (currentIndex < availableYears.length - 1 && currentIndex !== -1) {
      handleYearChange(availableYears[currentIndex + 1]);
    }
  };

  const handleNextYear = () => {
    const currentIndex = availableYears.indexOf(activeYear);
    if (currentIndex > 0) {
      handleYearChange(availableYears[currentIndex - 1]);
    }
  };

  // 4. Find active committee
  const currentCommittee = typeCommittees.find(
    (c) => String(c.year) === activeYear
  );

  // 5. Sort posts by priority ascending
  const posts = (currentCommittee?.posts as unknown as Post[]) || [];
  const sortedPosts = [...posts].sort((a, b) => {
    const priorityA = a.user_posts?.[0]?.priority ?? 999;
    const priorityB = b.user_posts?.[0]?.priority ?? 999;
    return priorityA - priorityB;
  });

  const title =
    committeeType === "EXECUTIVE"
      ? "Executive Committee"
      : "Election Committee";

  const currentIndex = availableYears.indexOf(activeYear);
  const hasPrev = currentIndex < availableYears.length - 1 && currentIndex !== -1;
  const hasNext = currentIndex > 0;

  return (
    <div className="space-y-8">
      {/* 1. Centered Header Section (Matching Mockup) */}
      <div className="flex flex-col items-center justify-center text-center space-y-5">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-(--text-primary)">
          {title}
        </h1>

        {/* 2. Centered Year Selector Bar (Matching Mockup: Prev [2027] [2026]... Next) */}
        {availableYears.length > 0 && (
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrevYear}
              disabled={!hasPrev}
              className="text-xs font-semibold px-3 py-1.5"
            >
              <ChevronLeft size={14} className="mr-0.5 inline" /> Prev
            </Button>

            <div className="flex items-center gap-1.5 flex-wrap justify-center">
              {availableYears.map((yr) => {
                const isActive = activeYear === yr;
                return (
                  <Button
                    key={yr}
                    variant={isActive ? "primary" : "outline"}
                    size="sm"
                    onClick={() => handleYearChange(yr)}
                    className="text-xs font-bold px-3.5 py-1.5 min-w-[3.5rem]"
                  >
                    {yr}
                  </Button>
                );
              })}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleNextYear}
              disabled={!hasNext}
              className="text-xs font-semibold px-3 py-1.5"
            >
              Next <ChevronRight size={14} className="ml-0.5 inline" />
            </Button>
          </div>
        )}
      </div>

      {/* 3. Member Cards Grid (Matching Wireframe: 4 cols on lg, 3 cols on md, 2 cols on sm, 1 col on xs) */}
      {!currentCommittee || sortedPosts.length === 0 ? (
        <Empty className="my-8 py-16 border border-dashed border-(--border-color) rounded-3xl bg-(--card-bg)">
          <EmptyMedia variant="icon">
            <Users className="h-6 w-6 text-(--text-muted)" />
          </EmptyMedia>
          <EmptyTitle>No Committee Data Found</EmptyTitle>
          <EmptyDescription>
            There are no members configured for {title}{" "}
            {activeYear ? `(${activeYear})` : ""}.
          </EmptyDescription>
        </Empty>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-4">
          {sortedPosts.map((post) => (
            <MemberCard key={post.postId} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}

export function CommitteePageSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Centered Title & Year Bar Skeleton */}
      <div className="flex flex-col items-center justify-center space-y-4">
        <div className="h-10 w-64 rounded-xl bg-(--border-color)/40" />
        <div className="flex items-center gap-2">
          <div className="h-8 w-16 rounded-md bg-(--border-color)/30" />
          <div className="h-8 w-16 rounded-md bg-(--border-color)/40" />
          <div className="h-8 w-16 rounded-md bg-(--border-color)/30" />
          <div className="h-8 w-16 rounded-md bg-(--border-color)/30" />
        </div>
      </div>

      {/* 4-column Member Card Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col rounded-2xl border border-(--border-color) bg-(--card-bg) overflow-hidden"
          >
            <div className="aspect-[3/4] w-full bg-(--stat-card-bg)" />
            <div className="p-5 flex flex-col items-center space-y-2">
              <div className="h-4 w-28 rounded bg-(--border-color)/50" />
              <div className="h-3 w-36 rounded bg-(--border-color)/40" />
              <div className="my-2 h-px w-3/4 bg-(--border-color)" />
              <div className="h-3 w-20 rounded bg-(--border-color)/30" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
