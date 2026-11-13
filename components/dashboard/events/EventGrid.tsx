"use client";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EventCard,
  EventCardData,
} from "@/components/ui";

import { motion } from "framer-motion";
import { CalendarDays } from "lucide-react";

const eventGroups = [
  { value: "WORKSHOP", label: "Workshop", types: ["WORKSHOP"] },
  { value: "SEMINAR", label: "Seminar", types: ["SEMINAR"] },
  { value: "CONFERENCE", label: "Conference", types: ["CONFERENCE"] },
  { value: "CONTEST", label: "Contest", types: ["CONTEST"] },
  { value: "OTHER", label: "Others", types: ["OTHER", "ELECTION"] }, // 👈 ELECTION ও OTHER দুটোকেই "Others" গ্রুপে অন্তর্ভুক্ত রাখা হলো
];

type EventGridProps = {
  events: (EventCardData & { status?: string })[];
  selectedType?: string;
};

export default function EventGrid({ events }: EventGridProps) {
  if (!events || events.length === 0) {
    return (
      <Empty className="my-8">
        <EmptyMedia>
          <CalendarDays className="h-6 w-6" />
        </EmptyMedia>
        <EmptyHeader>
          <EmptyTitle>No events found</EmptyTitle>
          <EmptyDescription>
            No events available under this category or search query.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  // ডাটাবেজ থেকে প্রাপ্ত ডাটা অনুযায়ী গ্রুপ তৈরি
  const groupedEvents = eventGroups
    .map((group) => ({
      ...group,
      events: events.filter((e) => group.types.includes(e.type)),
    }))
    .filter((group) => group.events.length > 0);

  return (
    <div className="space-y-12">
      {groupedEvents.map((group) => (
        <section key={group.value}>
          {/* Group Title and Count */}
          <h2 className="mb-4 text-sm font-semibold text-(--text-secondary)">
            {group.label} ({group.events.length})
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {group.events.map((event, index) => (
              <motion.div
                key={event.eventId}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05, margin: "0px 0px -50px 0px" }}
                transition={{
                  duration: 0.35,
                  ease: [0.21, 0.47, 0.32, 0.98],
                  delay: (index % 3) * 0.05,
                }}
                className="relative"
              >
               <EventCard event={event} isDashboard={true} />

                {/* Dashboard Event Status Badge */}
                {event.status && (
                  <span className="pointer-events-none absolute right-4 top-4 z-10 rounded-full bg-(--card-bg)/90 backdrop-blur-xs px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider shadow-sm border border-(--btn-secondary-border)">
                    {event.status}
                  </span>
                )}
              </motion.div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}