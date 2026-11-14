"use client";

import { useRef, useState, useEffect } from "react";
import { useWindowVirtualizer } from "@tanstack/react-virtual";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EventCard,
  EventCardData,
} from "@/components/ui";
import { CalendarDays } from "lucide-react";

type EventGridProps = {
  events: (EventCardData & { status?: string })[];
  isDashboard?: boolean;
};

function useResponsiveColumns() {
  const [columns, setColumns] = useState(3);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 640) {
        setColumns(1);
      } else if (width < 1024) {
        setColumns(2);
      } else {
        setColumns(3);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return columns;
}

export default function EventGrid({ events, isDashboard = true }: EventGridProps) {
  const columns = useResponsiveColumns();
  const parentRef = useRef<HTMLDivElement>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [scrollMargin, setScrollMargin] = useState(0);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const updateOffset = () => {
      if (parentRef.current) {
        setScrollMargin(parentRef.current.offsetTop);
      }
    };
    updateOffset();
    window.addEventListener("resize", updateOffset);
    return () => window.removeEventListener("resize", updateOffset);
  }, [isMounted]);

  const rowCount = Math.ceil((events?.length || 0) / columns);

  const virtualizer = useWindowVirtualizer({
    count: rowCount,
    estimateSize: () => 480,
    overscan: 2,
    scrollMargin,
  });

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

  // Initial SSR render
  if (!isMounted) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {events.slice(0, 9).map((event, index) => (
          <div key={event.eventId} className="relative">
            <EventCard
              event={event}
              isDashboard={isDashboard}
              priority={index < 2}
            />
            {isDashboard && event.status && (
              <span className="pointer-events-none absolute right-4 top-4 z-10 rounded-full bg-(--card-bg)/90 backdrop-blur-xs px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider shadow-sm border border-(--btn-secondary-border)">
                {event.status}
              </span>
            )}
          </div>
        ))}
      </div>
    );
  }

  const virtualRows = virtualizer.getVirtualItems();

  return (
    <div
      ref={parentRef}
      className="relative w-full"
      style={{
        minHeight: `${virtualizer.getTotalSize()}px`,
      }}
    >
      {virtualRows.map((virtualRow) => {
        const startIndex = virtualRow.index * columns;
        const rowEvents = events.slice(startIndex, startIndex + columns);

        return (
          <div
            key={virtualRow.key}
            data-index={virtualRow.index}
            ref={virtualizer.measureElement}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              transform: `translateY(${virtualRow.start - virtualizer.options.scrollMargin}px)`,
            }}
            className="pb-6"
          >
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rowEvents.map((event, idx) => (
                <div key={event.eventId} className="relative">
                  <EventCard
                    event={event}
                    isDashboard={isDashboard}
                    priority={virtualRow.index === 0 && idx < 2}
                  />
                  {isDashboard && event.status && (
                    <span className="pointer-events-none absolute right-4 top-4 z-10 rounded-full bg-(--card-bg)/90 backdrop-blur-xs px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider shadow-sm border border-(--btn-secondary-border)">
                      {event.status}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
