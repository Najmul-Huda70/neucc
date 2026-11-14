import {
  EventSkeleton,
} from "@/components/ui";
import { Suspense } from "react";
import EventFilterBar from "@/components/public/events/EventFilterBar";
import EventGrid from "@/components/public/events/EventGrid";
import { getPublicEvents } from "@/lib/services/events";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Events | NEU Computer Club",
  description: "Explore all events organized by NEU Computer Club.",
};

type PageProps = {
  searchParams: Promise<{ search?: string; type?: string }>;
};

export default async function PublicEventsPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const searchQuery = resolvedParams.search || "";
  const selectedType = resolvedParams.type || "ALL";

  return (
    <section className="mx-auto w-full max-w-7xl px-6 sm:px-8 space-y-8 pt-10 lg:pt-14">
      <Suspense
        key={`${searchQuery}-${selectedType}`}
        fallback={<EventSkeleton />}
      >
        <AsyncEventSection search={searchQuery} type={selectedType} />
      </Suspense>
    </section>
  );
}

async function AsyncEventSection({
  search,
  type,
}: {
  search: string;
  type: string;
}) {
  const { items: allEvents, typeCounts, total } = await getPublicEvents();

  const query = search.toLowerCase().trim();

  // In-memory instant search and type filtering over all initial events
  const filteredEvents = allEvents.filter((event) => {
    const titleMatch = event.title?.toLowerCase().includes(query);
    const typeMatch = event.type?.toLowerCase().includes(query);
    const matchesSearch = !query || titleMatch || typeMatch;

    const matchesType =
      type === "ALL" ||
      (type === "OTHER"
        ? event.type === "OTHER" || event.type === "ELECTION"
        : event.type === type);

    return matchesSearch && matchesType;
  });

  return (
    <>
      {/* Search & Category Filter Bar with Live Counts */}
      <EventFilterBar
        initialSearch={search}
        initialType={type}
        typeCounts={typeCounts}
        totalCount={total}
      />

      {/* Unified Continuous Virtualized Grid without category splitting */}
      <EventGrid events={filteredEvents} isDashboard={false} />
    </>
  );
}
