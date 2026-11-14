"use client";

import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "./Button";

export interface YearPaginationProps {
  availableYears: string[];
  activeYear: string;
  onYearChange: (year: string) => void;
  pageSize?: number;
  className?: string;
}

export default function YearPagination({
  availableYears,
  activeYear,
  onYearChange,
  pageSize = 10,
  className = "",
}: YearPaginationProps) {
  const shouldReduceMotion = useReducedMotion();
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
    <div className={`flex items-center justify-center gap-2 flex-wrap ${className}`}>
      <Button
        variant="outline"
        size="sm"
        onClick={handlePrevWindow}
        disabled={!hasPrev}
        className="text-xs font-semibold px-3 py-1.5"
      >
        <ChevronLeft size={14} className="mr-0.5 inline" /> Prev
      </Button>

      <motion.div
        key={startIndex}
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0.7 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="flex items-center gap-1.5 flex-wrap justify-center"
      >
        {visibleYears.map((yr) => {
          const isActive = activeYear === yr;
          return (
            <Button
              key={yr}
              variant={isActive ? "primary" : "outline"}
              size="sm"
              onClick={() => onYearChange(yr)}
              className="text-xs font-bold px-3.5 py-1.5 min-w-[3.5rem] transition-all duration-200"
            >
              {yr}
            </Button>
          );
        })}
      </motion.div>

      <Button
        variant="outline"
        size="sm"
        onClick={handleNextWindow}
        disabled={!hasNext}
        className="text-xs font-semibold px-3 py-1.5"
      >
        Next <ChevronRight size={14} className="ml-0.5 inline" />
      </Button>
    </div>
  );
}
