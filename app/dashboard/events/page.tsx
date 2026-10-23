import { Suspense } from "react";
import type { Metadata } from "next";
import { getAllEventsForDashboard } from "@/lib/services";
import { DashboardEventFilterBar, EventGrid } from "@/components/dashboard/events";
import { EventSkeleton } from "@/components/ui/skeleton";
export const metadata: Metadata = {
  title: "Event Management — NEUCC Dashboard",
  description: "Manage workshops, seminars, contests, and other events.",
};

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ search?: string; type?: string; status?: string }>;
};

export default async function DashboardEventsPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const searchQuery = resolvedParams.search || "";
  const selectedType = resolvedParams.type || "ALL";
  const selectedStatus = resolvedParams.status || "ALL";

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-(--bg-app) px-4 pt-6 pb-6 text-(--text-primary) sm:px-6">
      <div className="mx-auto w-full max-w-7xl space-y-8">
        {/* Header & Filter Bar */}
        <DashboardEventFilterBar
          initialSearch={searchQuery}
          initialType={selectedType}
          initialStatus={selectedStatus}
        />

        {/* Async Grid Container with Suspense Fallback */}
        <Suspense
          key={`${searchQuery}-${selectedType}-${selectedStatus}`}
          fallback={<EventSkeleton />}
        >
          <AsyncEventGrid
            search={searchQuery}
            type={selectedType}
            status={selectedStatus}
          />
        </Suspense>
      </div>
    </div>
  );
}

// Data Fetching and Logic Component
async function AsyncEventGrid({
  search,
  type,
  status,
}: {
  search: string;
  type: string;
  status: string;
}) {
  const result = await getAllEventsForDashboard({
    page: 1,
    pageSize: 100,
    type: type === "ALL" ? undefined : (type as any),
    status: status === "ALL" ? undefined : (status as any),
  });

  const events = result.items || [];
  const query = search.toLowerCase().trim();

  // Client/In-memory Search Matching
  const filteredEvents = events.filter((event) => {
    const titleMatch = event.title?.toLowerCase().includes(query);
    const typeMatch = event.type?.toLowerCase().includes(query);
    const descMatch = event.shortDescription?.toLowerCase().includes(query);

    return !query || titleMatch || typeMatch || descMatch;
  });

  return <EventGrid events={filteredEvents as any} selectedType={type} />;
}
