"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { DashboardEventFilterBar, EventGrid } from "@/components/dashboard/events";
import { EventPagination } from "@/components/ui";

const PAGE_SIZE = 60;

type DashboardEventsContentProps = {
  initialEvents: any[];
  typeCounts?: Record<string, number>;
  totalCount?: number;
  initialSearch?: string;
  initialType?: string;
  initialPage?: number;
};

export default function DashboardEventsContent({
  initialEvents = [],
  typeCounts,
  totalCount,
  initialSearch = "",
  initialType = "ALL",
  initialPage = 1,
}: DashboardEventsContentProps) {
  const searchParams = useSearchParams();
  const gridContainerRef = useRef<HTMLDivElement>(null);

  const currentTypeParam = searchParams.get("type") || initialType || "ALL";
  const currentSearchParam = searchParams.get("search") || initialSearch || "";
  const currentPageParam = Number(searchParams.get("page")) || initialPage || 1;

  const [activeType, setActiveType] = useState<string>(currentTypeParam);
  const [activeSearch, setActiveSearch] = useState<string>(currentSearchParam);
  const [currentPage, setCurrentPage] = useState<number>(currentPageParam);

  // Sync state if URL query params change (e.g. search input execution or direct navigation)
  useEffect(() => {
    const nextType = searchParams.get("type") || initialType || "ALL";
    const nextSearch = searchParams.get("search") || initialSearch || "";
    const nextPage = Number(searchParams.get("page")) || initialPage || 1;
    setActiveType(nextType);
    setActiveSearch(nextSearch);
    setCurrentPage(nextPage);
  }, [searchParams, initialType, initialSearch, initialPage]);

  // Support native browser popstate (back / forward navigation)
  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      setActiveType(params.get("type") || "ALL");
      setActiveSearch(params.get("search") || "");
      setCurrentPage(Number(params.get("page")) || 1);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const handleTypeChange = (type: string) => {
    if (type === activeType) return;
    setActiveType(type);
    setCurrentPage(1);

    // Instant in-place URL update without triggering slow server re-fetch or skeleton flicker
    const params = new URLSearchParams(window.location.search);
    if (type && type !== "ALL") {
      params.set("type", type);
    } else {
      params.delete("type");
    }
    params.delete("page");
    const queryString = params.toString();
    const newUrl = `${window.location.pathname}${queryString ? `?${queryString}` : ""}`;
    window.history.replaceState(null, "", newUrl);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);

    const params = new URLSearchParams(window.location.search);
    if (page > 1) {
      params.set("page", String(page));
    } else {
      params.delete("page");
    }
    const queryString = params.toString();
    const newUrl = `${window.location.pathname}${queryString ? `?${queryString}` : ""}`;
    window.history.replaceState(null, "", newUrl);

    // Smoothly scroll back to the top of the event grid
    if (typeof window !== "undefined") {
      const topOffset = gridContainerRef.current?.offsetTop ?? 0;
      window.scrollTo({
        top: Math.max(0, topOffset - 80),
        behavior: "smooth",
      });
    }
  };

  const query = activeSearch.toLowerCase().trim();

  // Instant in-memory search and type filtering over all loaded events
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

  // Pagination calculation: 60 events per page
  const totalFilteredCount = filteredEvents.length;
  const totalPages = Math.max(1, Math.ceil(totalFilteredCount / PAGE_SIZE));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

  // Slice exactly up to 60 events for the current page
  const paginatedEvents = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * PAGE_SIZE;
    return filteredEvents.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredEvents, safeCurrentPage]);

  return (
    <div className="space-y-8" ref={gridContainerRef}>
      {/* 1. Top Header & Category Filters - ALWAYS DISPLAYED, ZERO BLINK */}
      <DashboardEventFilterBar
        initialSearch={activeSearch}
        initialType={activeType}
        typeCounts={typeCounts}
        totalCount={totalCount}
        onTypeChange={handleTypeChange}
      />

      {/* 2. Events Grid Area - TANSTACK VIRTUALIZER ON CURRENT 60 ITEMS */}
      <EventGrid events={paginatedEvents} isDashboard={true} />

      {/* 3. Pagination Bar */}
      <EventPagination
        currentPage={safeCurrentPage}
        totalItems={totalFilteredCount}
        pageSize={PAGE_SIZE}
        onPageChange={handlePageChange}
      />
    </div>
  );
}
