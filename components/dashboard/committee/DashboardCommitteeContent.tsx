"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import Button from "@/components/ui/Button";
import MemberCard from "@/components/public/MemberCard";
import { getPublicCommittees } from "@/lib/services/committees";
import { Post } from "@/lib/types";

interface DashboardCommitteeContentProps {
  committeeType: "EXECUTIVE" | "ELECTION";
  initialCommittees: Awaited<ReturnType<typeof getPublicCommittees>>;
  initialYear?: string;
}

const PAGE_SIZE = 10;

export default function DashboardCommitteeContent({
  committeeType,
  initialCommittees,
  initialYear = "",
}: DashboardCommitteeContentProps) {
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

  // Pagination / Windowing for years (only when availableYears.length > 10)
  const showPagination = availableYears.length > PAGE_SIZE;
  const [startIndex, setStartIndex] = useState(0);

  // Keep window in sync when activeYear or availableYears changes
  useEffect(() => {
    if (availableYears.length <= PAGE_SIZE) {
      setStartIndex(0);
      return;
    }
    const idx = availableYears.indexOf(activeYear);
    if (idx !== -1) {
      setStartIndex((currentStart) => {
        if (idx >= currentStart && idx < currentStart + PAGE_SIZE) {
          return currentStart;
        }
        const maxStart = Math.max(0, availableYears.length - PAGE_SIZE);
        return Math.min(Math.max(0, Math.floor(idx / PAGE_SIZE) * PAGE_SIZE), maxStart);
      });
    }
  }, [activeYear, availableYears]);

  // Click Previous: show previous 10 years, if not enough, clamp to first 10
  const handlePrevWindow = () => {
    setStartIndex((prev) => Math.max(0, prev - PAGE_SIZE));
  };

  // Click Next: show next 10 years, if not enough, clamp to last 10
  const handleNextWindow = () => {
    setStartIndex((prev) => {
      const nextIndex = prev + PAGE_SIZE;
      const maxIndex = Math.max(0, availableYears.length - PAGE_SIZE);
      return Math.min(nextIndex, maxIndex);
    });
  };

  const hasPrev = startIndex > 0;
  const hasNext = startIndex < availableYears.length - PAGE_SIZE;

  const visibleYears = showPagination
    ? availableYears.slice(startIndex, startIndex + PAGE_SIZE)
    : availableYears;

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

  const breadcrumbs = [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Committees", href: "/dashboard/committees" },
    { label: title },
  ];

  return (
    <div className="space-y-8">
      {/* 1. Page Header (Breadcrumbs, Title, Create Committee Primary Button - NO search/filter) */}
      <PageHeader
        title={title}
        breadcrumbs={breadcrumbs}
        action={
          <Button
            href="/dashboard/committees/create"
            variant="primary"
            size="sm"
          >
            <Plus size={15} />
            <span>Create Committee</span>
          </Button>
        }
      />

      {/* 2. Centered Year Selector Bar (Prev, Years, Next) */}
      {availableYears.length > 0 && (
        <div className="flex items-center justify-center gap-2 flex-wrap pb-2">
          {showPagination && (
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrevWindow}
              disabled={!hasPrev}
              className="text-xs font-semibold px-3 py-1.5"
            >
              <ChevronLeft size={14} className="mr-0.5 inline" /> Prev
            </Button>
          )}

          <div className="flex items-center gap-1.5 flex-wrap justify-center">
            {visibleYears.map((yr) => {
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

          {showPagination && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleNextWindow}
              disabled={!hasNext}
              className="text-xs font-semibold px-3 py-1.5"
            >
              Next <ChevronRight size={14} className="ml-0.5 inline" />
            </Button>
          )}
        </div>
      )}

      {/* 3. Committee Members Grid */}
      {!currentCommittee || sortedPosts.length === 0 ? (
        <div className="text-center p-16 border border-dashed border-(--border-color) rounded-3xl bg-(--card-bg) my-8">
          <h3 className="text-base font-bold text-(--text-primary)">
            No Committee Data Found
          </h3>
          <p className="text-xs text-(--text-muted) mt-1.5">
            There are no members configured for {title} {activeYear ? `(${activeYear})` : ""}.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 pt-2">
          {sortedPosts.map((post) => (
            <MemberCard
              key={post.postId}
              post={post}
              role="ADMIN"
              committeeId={currentCommittee.committeeId}
              onDeleteSuccess={() => router.refresh()}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function DashboardCommitteeSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Header Skeleton */}
      <div className="space-y-3 pb-2 border-b border-(--border-color)">
        <div className="h-4 w-44 rounded bg-(--border-color)/30" />
        <div className="flex items-center justify-between">
          <div className="h-8 w-56 rounded-xl bg-(--border-color)/40" />
          <div className="h-9 w-36 rounded-xl bg-(--border-color)/40" />
        </div>
      </div>

      {/* Centered Year Selector Bar Skeleton */}
      <div className="flex items-center justify-center gap-2">
        <div className="h-8 w-16 rounded-md bg-(--border-color)/30" />
        <div className="h-8 w-16 rounded-md bg-(--border-color)/40" />
        <div className="h-8 w-16 rounded-md bg-(--border-color)/30" />
        <div className="h-8 w-16 rounded-md bg-(--border-color)/30" />
      </div>

      {/* Member Cards Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col w-full max-w-xs h-[420px] mx-auto rounded-2xl border border-(--border-color) bg-(--card-bg) overflow-hidden"
          >
            <div className="flex-1 w-full bg-(--stat-card-bg)" />
            <div className="shrink-0 p-4 flex flex-col items-center space-y-2 border-t border-(--border-color)/50">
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
