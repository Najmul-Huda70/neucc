import type { Metadata } from "next";
import { getAllEventsForDashboard } from "@/lib/services";
import { DashboardEventsContent } from "@/components/dashboard/events";

export const metadata: Metadata = {
  title: "Event Management — NEUCC Dashboard",
  description: "Manage workshops, seminars, contests, and other events.",
};

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ search?: string; type?: string; page?: string }>;
};

export default async function DashboardEventsPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const searchQuery = resolvedParams.search || "";
  const selectedType = resolvedParams.type || "ALL";
  const initialPage = Number(resolvedParams.page) || 1;

  const { items: allEvents, typeCounts, total } = await getAllEventsForDashboard();

  return (
    <DashboardEventsContent
      initialEvents={allEvents}
      typeCounts={typeCounts}
      totalCount={total}
      initialSearch={searchQuery}
      initialType={selectedType}
      initialPage={initialPage}
    />
  );
}
