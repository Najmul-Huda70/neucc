"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { DashboardEventFilterBar, EventGrid } from "@/components/dashboard/events";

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
  const searchParams = useSearchParams();

  const currentTypeParam = searchParams.get("type") || initialType || "ALL";
  const currentSearchParam = searchParams.get("search") || initialSearch || "";

  const [activeType, setActiveType] = useState<string>(currentTypeParam);
  const [activeSearch, setActiveSearch] = useState<string>(currentSearchParam);

  // Sync state if URL query params change (e.g. search input execution)
  useEffect(() => {
    const nextType = searchParams.get("type") || initialType || "ALL";
    const nextSearch = searchParams.get("search") || initialSearch || "";
    setActiveType(nextType);
    setActiveSearch(nextSearch);
  }, [searchParams, initialType, initialSearch]);

  // Support native browser popstate (back / forward navigation)
  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      setActiveType(params.get("type") || "ALL");
      setActiveSearch(params.get("search") || "");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const handleTypeChange = (type: string) => {
    if (type === activeType) return;
    setActiveType(type);

    // Instant in-place URL update without triggering slow server re-fetch or skeleton flicker
    const params = new URLSearchParams(window.location.search);
    if (type && type !== "ALL") {
      params.set("type", type);
    } else {
      params.delete("type");
    }
    const queryString = params.toString();
    const newUrl = `${window.location.pathname}${queryString ? `?${queryString}` : ""}`;
    window.history.replaceState(null, "", newUrl);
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

      {/* 2. Events Grid Area - INSTANT DISPLAY, ZERO SKELETON FLICKER */}
      <EventGrid events={filteredEvents} isDashboard={true} />
    </div>
  );
}
