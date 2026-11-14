"use client";
import {
  Button,
  Empty,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
  MemberCard,
  YearPagination,
  YearPaginationSkeleton,
} from "@/components/ui";

import { useState, useEffect, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Users } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import { getPublicCommittees } from "@/lib/services/committees";
import { Post } from "@/lib/types";

interface DashboardCommitteeContentProps {
  committeeType: "EXECUTIVE" | "ELECTION";
  initialCommittees: Awaited<ReturnType<typeof getPublicCommittees>>;
  allYears?: string[];
  initialYear?: string;
  totalCount?: number;
}

export default function DashboardCommitteeContent({
  committeeType,
  initialCommittees,
  allYears = [],
  initialYear = "",
  totalCount,
}: DashboardCommitteeContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentYearParam = searchParams.get("year") || initialYear;

  // 1. Filter committees of the selected type
  const typeCommittees = initialCommittees.filter(
    (c) => String(c.type).toUpperCase() === committeeType
  );

  // 2. Extract available years sorted descending (from allYears or fallback)
  const availableYears =
    allYears && allYears.length > 0
      ? allYears
      : Array.from(new Set(typeCommittees.map((c) => String(c.year)))).sort(
          (a, b) => Number(b) - Number(a)
        );

  const defaultYear =
    availableYears.includes(currentYearParam) || availableYears.length === 0
      ? currentYearParam || availableYears[0] || ""
      : availableYears[0];

  // Local state for instant active year switch & card-only skeleton loading
  const [activeYear, setActiveYear] = useState<string>(defaultYear);
  const [isChangingYear, setIsChangingYear] = useState(false);

  // Sync state if URL query or availableYears changes (e.g. browser back/forward)
  useEffect(() => {
    const computed =
      availableYears.includes(currentYearParam) || availableYears.length === 0
        ? currentYearParam || availableYears[0] || ""
        : availableYears[0];

    if (computed && computed !== activeYear) {
      setIsChangingYear(true);
      setActiveYear(computed);
      const timer = setTimeout(() => setIsChangingYear(false), 250);
      return () => clearTimeout(timer);
    }
  }, [currentYearParam, availableYears]);

  const handleYearChange = (year: string) => {
    if (year === activeYear) return;
    setIsChangingYear(true);
    setActiveYear(year);

    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (year) {
        params.set("year", year);
      } else {
        params.delete("year");
      }
      router.push(`?${params.toString()}`, { scroll: false });
    });

    setTimeout(() => {
      setIsChangingYear(false);
    }, 250);
  };

  const isLoading = isChangingYear || isPending;

  // 4. Find active committee
  const currentCommittee = typeCommittees.find(
    (c) => String(c.year) === activeYear
  );

  // 5. Sort posts by priority ascending
  const posts = (currentCommittee?.posts as unknown as Post[]) || [];
  const sortedPosts = [...posts].sort((a, b) => {
    const priorityA = a.priority ?? 999;
    const priorityB = b.priority ?? 999;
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
        title={
          <span className="inline-flex items-center gap-2.5">
            <span>{title}</span>
            <span className="inline-flex items-center justify-center px-2.5 py-0.5 text-xs sm:text-sm font-semibold rounded-full bg-(--stat-card-bg) text-(--text-secondary) border border-(--border-color) shadow-2xs">
              {totalCount ?? availableYears.length}
            </span>
          </span>
        }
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
      <YearPagination
        availableYears={availableYears}
        activeYear={activeYear}
        onYearChange={handleYearChange}
        disabled={isLoading}
        className="pb-2"
      />

      {/* 3. Committee Members Grid */}
      {isLoading ? (
        <DashboardMemberCardsSkeleton />
      ) : !currentCommittee || sortedPosts.length === 0 ? (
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

export function DashboardMemberCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 pt-2 animate-pulse">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col w-full max-w-xs h-[360px] mx-auto rounded-lg border border-(--border-color) bg-(--card-bg) shadow-2xs overflow-hidden"
        >
          {/* Upper Image Box Skeleton matching MemberCard */}
          <div className="relative flex-1 min-h-0 w-full overflow-hidden bg-(--stat-card-bg) flex items-center justify-center">
            <div className="h-20 w-20 rounded-full bg-(--card-bg)/70 border border-(--border-color)/50" />
          </div>

          {/* Bottom Details Footer matching MemberCard */}
          <div className="shrink-0 p-4 flex flex-col items-center justify-center space-y-2 border-t border-(--border-color)/50 bg-(--card-bg)">
            <div className="h-4.5 w-32 rounded-md bg-(--border-color)/50" />
            <div className="h-5 w-28 rounded-full bg-(--border-color)/40" />
            <div className="h-3.5 w-20 rounded bg-(--border-color)/30" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DashboardCommitteeSkeleton({
  committeeType = "EXECUTIVE",
}: {
  committeeType?: "EXECUTIVE" | "ELECTION";
}) {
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
      {/* 1. Real Top PageHeader with pulsing count skeleton pill & real Create Button */}
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2.5">
            <span>{title}</span>
            <span
              className="inline-flex items-center justify-center px-2.5 py-0.5 text-xs sm:text-sm font-semibold rounded-full bg-(--stat-card-bg) text-(--text-secondary) border border-(--border-color) shadow-2xs animate-pulse min-w-[2.2rem] h-6"
              aria-label="Loading total count"
            />
          </span>
        }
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

      {/* 2. Realistic Year Selector Bar Skeleton with Prev, Year Pills, Next */}
      <YearPaginationSkeleton className="pb-2" />

      {/* 3. 3-Column Member Cards Grid Skeleton */}
      <DashboardMemberCardsSkeleton />
    </div>
  );
}
