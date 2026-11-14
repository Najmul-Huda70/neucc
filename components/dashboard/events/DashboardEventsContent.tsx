"use client";

import { useState, useEffect, useMemo, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DashboardEventFilterBar, EventGrid } from "@/components/dashboard/events";
import { EventSkeleton } from "@/components/ui";

type DashboardEventsContentProps = {
  initialEvents: any[];
  typeCounts?: Record<string, number>;
  totalCount?: number;
  initialSearch?: string;
  initialType?: string;
};

export default function DashboardEventsContent({
  initialEvents = [],
  typeCounts,
  totalCount,
  initialSearch = "",
  initialType = "ALL",
}: DashboardEventsContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentTypeParam = searchParams.get("type") || initialType || "ALL";
  const currentSearchParam = searchParams.get("search") || initialSearch || "";

  const [activeType, setActiveType] = useState<string>(currentTypeParam);
  const [activeSearch, setActiveSearch] = useState<string>(currentSearchParam);
  const [isChangingFilter, setIsChangingFilter] = useState(false);

  // Sync state if URL query params change (e.g. browser back/forward or search form submit)
  useEffect(() => {
    const nextType = searchParams.get("type") || initialType || "ALL";
    const nextSearch = searchParams.get("search") || initialSearch || "";

    if (nextType !== activeType || nextSearch !== activeSearch) {
      setIsChangingFilter(true);
      setActiveType(nextType);
      setActiveSearch(nextSearch);
      const timer = setTimeout(() => setIsChangingFilter(false), 200);
      return () => clearTimeout(timer);
    }
  }, [searchParams, initialType, initialSearch, activeType, activeSearch]);

  const handleTypeChange = (type: string) => {
    if (type === activeType) return;
    setIsChangingFilter(true);
    setActiveType(type);

    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (type && type !== "ALL") {
        params.set("type", type);
      } else {
        params.delete("type");
      }
      router.push(`?${params.toString()}`, { scroll: false });
    });

    setTimeout(() => {
      setIsChangingFilter(false);
    }, 200);
  };

  const query = activeSearch.toLowerCase().trim();

  // Instant in-memory search and type filtering over all events
  const filteredEvents = useMemo(() => {
    return initialEvents.filter((event) => {
      const titleMatch = event.title?.toLowerCase().includes(query);
      const typeMatch = event.type?.toLowerCase().includes(query);
      const descMatch = event.shortDescription?.toLowerCase().includes(query);
      const matchesSearch = !query || titleMatch || typeMatch || descMatch;

      const matchesType =
        activeType === "ALL" ||
        (activeType === "OTHER"
          ? event.type === "OTHER" || event.type === "ELECTION"
          : event.type === activeType);

      return matchesSearch && matchesType;
    });
  }, [initialEvents, query, activeType]);

  const isLoading = isChangingFilter || isPending;

  return (
    <div className="space-y-8">
      {/* 1. Top Header & Category Filters - ALWAYS DISPLAYED, ZERO BLINK */}
      <DashboardEventFilterBar
        initialSearch={activeSearch}
        initialType={activeType}
        typeCounts={typeCounts}
        totalCount={totalCount}
        onTypeChange={handleTypeChange}
      />

      {/* 2. Events Grid Area - ONLY THIS SHOWS SKELETON LOADING */}
      {isLoading ? (
        <EventSkeleton count={6} isDashboard={true} />
      ) : (
        <EventGrid events={filteredEvents} isDashboard={true} />
      )}
    </div>
  );
}
