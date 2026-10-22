"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { Calendar as CalendarIcon, FileText } from "lucide-react";

interface EventItem {
  eventId: string;
  slug: string;
  title: string;
}

interface NoticeItem {
  noticeId: string;
  subject: string;
  shortName: string;
}

interface CalendarDayCellProps {
  day: number;
  colIndex: number;
  monthName: string;
  year: number;
  isToday: boolean;
  staff: boolean;
  events?: EventItem[];
  notices?: NoticeItem[];
}

export default function CalendarDayCell({
  day,
  colIndex,
  monthName,
  year,
  isToday,
  staff,
  events = [],
  notices = [],
}: CalendarDayCellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const hasEvents = events.length > 0;
  const hasNotices = notices.length > 0;
  const hasItems = hasEvents || hasNotices;

  const baseStyle = `relative flex h-8 sm:h-9 items-center justify-center rounded-xl text-xs transition-all cursor-pointer ${
    isToday
      ? "bg-(--btn-primary-bg) text-white font-bold shadow-xs"
      : "text-(--text-primary) hover:bg-(--card-hover)"
  }`;

  // ⭐️ Mouse Enter: Open immediately and clear any hide timer
  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(true);
  };

  // ⭐️ Mouse Leave: Wait 200ms before closing (gives time to move cursor to tooltip)
  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 200);
  };

  if (!hasItems) {
    return <div className={baseStyle}>{day}</div>;
  }

  const getPositionClass = () => {
    if (colIndex <= 1) return "left-0 origin-bottom-left";
    if (colIndex >= 5) return "right-0 origin-bottom-right";
    return "left-1/2 -translate-x-1/2 origin-bottom";
  };

  const formattedDateTitle = `${day} ${monthName} ${year}`;

  return (
    <div
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className={baseStyle}>
        <span>{day}</span>

        {/* Dot Indicators */}
        <span className="absolute bottom-1 flex items-center justify-center gap-0.5">
          {hasEvents && (
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isToday ? "bg-white" : "bg-(--text-secondary)"
              }`}
            />
          )}
          {hasNotices && (
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isToday ? "bg-emerald-200" : "bg-emerald-500"
              }`}
            />
          )}
        </span>
      </div>

      {/* ⭐️ Dynamic Tooltip */}
      {isOpen && (
        <div
          onMouseEnter={handleMouseEnter} // Tooltip-er opor mouse geleo open thakbe
          onMouseLeave={handleMouseLeave}
          className={`absolute bottom-full mb-1 w-48 sm:w-52 z-50 rounded-xl border border-(--border-color) bg-(--card-bg) p-2.5 shadow-lg animate-in fade-in zoom-in-95 duration-150 ${getPositionClass()}`}
        >
          {/* Header */}
          <div className="text-[10px] font-bold text-(--text-primary) border-b border-(--border-color) pb-1 mb-1.5 flex items-center justify-between">
            <span className="text-(--text-secondary) truncate">
              {formattedDateTitle}
            </span>
            <span className="text-[9px] font-mono text-(--text-muted) shrink-0 ml-1">
              {events.length}E • {notices.length}N
            </span>
          </div>

          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-0.5">
            {/* Events List */}
            {hasEvents && (
              <div>
                <span className="text-[9px] font-bold text-(--text-secondary) uppercase tracking-wider block mb-0.5">
                  Events
                </span>
                <div className="space-y-0.5">
                  {events.map((e) => (
                    <Link
                      key={e.eventId}
                      href={
                        staff
                          ? `/dashboard/events/${e.slug}`
                          : `/events/${e.slug}`
                      }
                      className="flex items-center gap-1.5 rounded-lg p-1 text-[11px] text-(--text-primary) hover:bg-(--active-tab-bg) transition-colors"
                    >
                      <CalendarIcon
                        size={11}
                        className="text-(--text-secondary) shrink-0"
                      />
                      <span className="truncate font-medium leading-tight">
                        {e.title}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Notices List */}
            {hasNotices && (
              <div>
                <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block mb-0.5">
                  Notices
                </span>
                <div className="space-y-0.5">
                  {notices.map((n) => (
                    <Link
                      key={n.noticeId}
                      href={`/dashboard/notice/${n.noticeId}/view`}
                      className="flex items-center justify-between gap-1.5 rounded-lg p-1 text-[11px] text-(--text-primary) hover:bg-emerald-500/10 transition-colors"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <FileText
                          size={11}
                          className="text-emerald-600 shrink-0"
                        />
                        <span className="truncate font-medium leading-tight">
                          {n.subject}
                        </span>
                      </div>
                      <span className="text-[8px] font-mono font-bold text-emerald-600 shrink-0">
                        {n.shortName}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}