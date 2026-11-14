"use client";

import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./Button";

export interface YearPaginationProps {
  availableYears: string[];
  activeYear: string;
  onYearChange: (year: string) => void;
  pageSize?: number;
  className?: string;
  disabled?: boolean;
}

export default function YearPagination({
  availableYears,
  activeYear,
  onYearChange,
  pageSize = 10,
  className = "",
  disabled = false,
}: YearPaginationProps) {
  const [startIndex, setStartIndex] = useState(0);

  // Keep window in sync when activeYear or availableYears changes
  useEffect(() => {
    if (availableYears.length <= pageSize) {
      setStartIndex(0);
      return;
    }
    const idx = availableYears.indexOf(activeYear);
    if (idx !== -1) {
      setStartIndex((currentStart) => {
        if (idx >= currentStart && idx < currentStart + pageSize) {
          return currentStart;
        }
        const maxStart = Math.max(0, availableYears.length - pageSize);
        return Math.min(Math.max(0, Math.floor(idx / pageSize) * pageSize), maxStart);
      });
    }
  }, [activeYear, availableYears, pageSize]);

  if (!availableYears || availableYears.length === 0) {
    return null;
  }

  // Click Previous: show previous pageSize years, and select its first year
  const handlePrevWindow = () => {
    const nextStart = Math.max(0, startIndex - pageSize);
    setStartIndex(nextStart);
    if (availableYears[nextStart]) {
      onYearChange(availableYears[nextStart]);
    }
  };

  // Click Next: show next pageSize years, and select its first year
  const handleNextWindow = () => {
    const maxStart = Math.max(0, availableYears.length - pageSize);
    const nextStart = Math.min(startIndex + pageSize, maxStart);
    setStartIndex(nextStart);
    if (availableYears[nextStart]) {
      onYearChange(availableYears[nextStart]);
    }
  };

  const hasPrev = startIndex > 0;
  const hasNext = startIndex + pageSize < availableYears.length;

  const visibleYears =
    availableYears.length > pageSize
      ? availableYears.slice(startIndex, startIndex + pageSize)
      : availableYears;

  return (
    <div
      role="navigation"
      aria-label="Committee Years Pagination"
      className={`flex items-center justify-center gap-2 flex-wrap ${className}`}
    >
      <Button
        variant="outline"
        size="sm"
        onClick={handlePrevWindow}
        disabled={disabled || !hasPrev}
        aria-label="Previous years"
        className="text-xs font-semibold px-3 py-1.5"
      >
        <ChevronLeft size={14} className="mr-0.5 inline" /> Prev
      </Button>

      <div className="flex items-center gap-1.5 flex-wrap justify-center">
        {visibleYears.map((yr) => {
          const isActive = activeYear === yr;
          return (
            <Button
              key={yr}
              variant={isActive ? "primary" : "outline"}
              size="sm"
              disabled={disabled}
              onClick={() => onYearChange(yr)}
              aria-label={`Year ${yr}`}
              aria-current={isActive ? "true" : undefined}
              className="text-xs font-bold px-3.5 py-1.5 min-w-[3.5rem] transition-all duration-200"
            >
              {yr}
            </Button>
          );
        })}
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={handleNextWindow}
        disabled={disabled || !hasNext}
        aria-label="Next years"
        className="text-xs font-semibold px-3 py-1.5"
      >
        Next <ChevronRight size={14} className="ml-0.5 inline" />
      </Button>
    </div>
  );
}

export function YearPaginationSkeleton({ className = "" }: { className?: string }) {
  return (
    <div
      role="navigation"
      aria-label="Loading committee years"
      className={`flex items-center justify-center gap-2 flex-wrap ${className}`}
    >
      <Button
        variant="outline"
        size="sm"
        disabled
        className="text-xs font-semibold px-3 py-1.5 opacity-60 pointer-events-none"
      >
        <ChevronLeft size={14} className="mr-0.5 inline" /> Prev
      </Button>

      <div className="flex items-center gap-1.5 flex-wrap justify-center">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className={`h-8 w-14 rounded-md bg-(--border-color)/40 animate-pulse min-w-[3.5rem] ${
              i === 0 ? "bg-(--border-color)/70" : ""
            }`}
          />
        ))}
      </div>

      <Button
        variant="outline"
        size="sm"
        disabled
        className="text-xs font-semibold px-3 py-1.5 opacity-60 pointer-events-none"
      >
        Next <ChevronRight size={14} className="ml-0.5 inline" />
      </Button>
    </div>
  );
}
