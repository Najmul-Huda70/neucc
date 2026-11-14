import {
  EventCard,
  EventCardData,
  SectionHeader,
} from "@/components/ui";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface RecentEventsProps {
  events: EventCardData[];
}

export default function RecentEvents({ events }: RecentEventsProps) {
  // Latest 6 events filter
  const latestEvents = events.slice(0, 6);

  if (!latestEvents || latestEvents.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-7xl px-6 sm:px-8 space-y-12">
      {/* Reusable Section Header */}
      <SectionHeader
        title="Recent and Upcoming Events"
        subtitle="Explore our latest workshops, tech talks, and club activities"
      />

      {/* Events Grid: Responsive (1 col mobile, 2 cols tablet, 3 cols desktop) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {latestEvents.map((event, index) => (
          <EventCard
            key={event.eventId}
            event={event as EventCardData}
            priority={index < 2}
          />
        ))}
      </div>

      {/* View All Events Button */}
      <div className="flex justify-center pt-4">
        <Link
          href="/events"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-(--btn-primary-bg) text-(--btn-primary-text) font-semibold text-sm shadow-sm hover:opacity-90 transition-all cursor-pointer"
        >
          <span>View All Events</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}
