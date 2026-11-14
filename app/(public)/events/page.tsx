import PublicEventsContent from "@/components/public/events/PublicEventsContent";
import { getCachedPublicEvents } from "@/lib/services/events";
import type { Metadata } from "next";

// Revalidate page via ISR every 15 minutes
export const revalidate = 900;

export const metadata: Metadata = {
  title: "Events | NEU Computer Club",
  description: "Explore all events organized by NEU Computer Club.",
};

type PageProps = {
  searchParams: Promise<{ search?: string; type?: string; page?: string }>;
};

export default async function PublicEventsPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const searchQuery = resolvedParams.search || "";
  const selectedType = resolvedParams.type || "ALL";
  const initialPage = Number(resolvedParams.page) || 1;

  const { items: allEvents, typeCounts, total } = await getCachedPublicEvents();

  return (
    <section className="mx-auto w-full max-w-7xl px-6 sm:px-8 space-y-8 pt-10 lg:pt-14">
      <PublicEventsContent
        initialEvents={allEvents}
        typeCounts={typeCounts}
        totalCount={total}
        initialSearch={searchQuery}
        initialType={selectedType}
        initialPage={initialPage}
      />
    </section>
  );
}
