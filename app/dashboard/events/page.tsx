import {
  EventSkeleton,
} from "@/components/ui";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getAllEventsForDashboard } from "@/lib/services";
import { DashboardEventFilterBar, EventGrid } from "@/components/dashboard/events";

export const metadata: Metadata = {
  title: "Event Management — NEUCC Dashboard",
  description: "Manage workshops, seminars, contests, and other events.",
};

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ search?: string; type?: string }>;
};

export default async function DashboardEventsPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const searchQuery = resolvedParams.search || "";
  const selectedType = resolvedParams.type || "ALL";

  return (
    <div className="space-y-8">
      <Suspense
        key={`${searchQuery}-${selectedType}`}
        fallback={<EventSkeleton isDashboard={true} />}
      >
        <AsyncDashboardEventSection
          search={searchQuery}
          type={selectedType}
        />
      </Suspense>
    </div>
  );
}

// Data Fetching and Logic Component
async function AsyncDashboardEventSection({
  search,
  type,
}: {
  search: string;
  type: string;
}) {
  const { items: allEvents, typeCounts, total } = await getAllEventsForDashboard();

  const query = search.toLowerCase().trim();

  // Client/In-memory Search & Type Matching over all initial events
  const filteredEvents = allEvents.filter((event) => {
    const titleMatch = event.title?.toLowerCase().includes(query);
    const typeMatch = event.type?.toLowerCase().includes(query);
    const descMatch = event.shortDescription?.toLowerCase().includes(query);
    const matchesSearch = !query || titleMatch || typeMatch || descMatch;

    const matchesType =
      type === "ALL" ||
      (type === "OTHER"
        ? event.type === "OTHER" || event.type === "ELECTION"
        : event.type === type);

    return matchesSearch && matchesType;
  });

  return (
    <>
      {/* Header, Search, Actions & Category Filter Bar with Live Counts */}
      <DashboardEventFilterBar
        initialSearch={search}
        initialType={type}
        typeCounts={typeCounts}
        totalCount={total}
      />

      {/* Unified Continuous Virtualized Grid without category splitting */}
      <EventGrid events={filteredEvents as any} isDashboard={true} />
    </>
  );
}
