"use client";
import {
  Button,
  Empty,
  EmptyDescription,
  EmptyMedia,
  EmptyTitle,
  MemberCard,
  YearPagination,
} from "@/components/ui";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Users } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { getPublicCommittees } from "@/lib/services/committees";
import { Post } from "@/lib/types";
import { MemberCardsSkeleton } from "./CommitteePageSkeleton";

interface CommitteePageContentProps {
  committeeType: "EXECUTIVE" | "ELECTION";
  initialCommittees: Awaited<ReturnType<typeof getPublicCommittees>>;
  allYears?: string[];
  initialYear?: string;
}

export default function CommitteePageContent({
  committeeType,
  initialCommittees,
  allYears = [],
  initialYear = "",
}: CommitteePageContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const shouldReduceMotion = useReducedMotion();

  const currentYearParam = searchParams.get("year") || initialYear;

  // 1. Filter committees of the selected type
  const typeCommittees = initialCommittees.filter(
    (c) => String(c.type).toUpperCase() === committeeType
  );

  // 2. Available years for pagination bar (from allYears or fallback to loaded committees)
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

    const params = new URLSearchParams(searchParams.toString());
    if (year) {
      params.set("year", year);
    } else {
      params.delete("year");
    }
    router.push(`?${params.toString()}`, { scroll: false });

    setTimeout(() => {
      setIsChangingYear(false);
    }, 250);
  };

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

  return (
    <div className="space-y-8">
      {/* Centered Year Selector Bar (Prev, Years, Next) - ALWAYS intact and visible */}
      <YearPagination
        availableYears={availableYears}
        activeYear={activeYear}
        onYearChange={handleYearChange}
      />

      {/* Member Cards Loading State or Content (Only Member Cards show skeleton during year switch) */}
      {isChangingYear ? (
        <MemberCardsSkeleton />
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
        <motion.div
          key={activeYear}
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-4"
        >
          {sortedPosts.map((post, index) => (
            <MemberCard
              key={post.postId}
              post={post}
              priority={index < 4}
            />
          ))}
        </motion.div>
      )}
    </div>
  );
}

export { default as CommitteePageSkeleton } from "./CommitteePageSkeleton";
