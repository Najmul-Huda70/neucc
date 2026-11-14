"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationFirst,
  PaginationLast,
  PaginationEllipsis,
} from "./pagination";

export interface EventPaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize?: number;
  itemLabel?: string;
  onPageChange: (page: number) => void;
  className?: string;
}

export default function EventPagination({
  currentPage,
  totalItems,
  pageSize = 60,
  itemLabel = "events",
  onPageChange,
  className = "",
}: EventPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  // Hide pagination completely if items are 60 or fewer
  if (totalItems <= pageSize) return null;

  const from = (currentPage - 1) * pageSize + 1;
  const to = Math.min(currentPage * pageSize, totalItems);

  // Generate visible page numbers with ellipsis when totalPages is large
  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    if (currentPage <= 4) {
      return [1, 2, 3, 4, 5, "ellipsis-end", totalPages];
    }

    if (currentPage >= totalPages - 3) {
      return [1, "ellipsis-start", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }

    return [1, "ellipsis-start", currentPage - 1, currentPage, currentPage + 1, "ellipsis-end", totalPages];
  };

  const pages = getPageNumbers();

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 pb-2 border-t border-(--border-color)",
        className
      )}
    >
      {/* 1. Showing Range Text */}
      <div className="text-xs sm:text-sm text-(--text-muted) select-none">
        Showing <span className="font-semibold text-(--text-primary)">{from}</span> to{" "}
        <span className="font-semibold text-(--text-primary)">{to}</span> of{" "}
        <span className="font-semibold text-(--text-primary)">{totalItems}</span> {itemLabel}
      </div>

      {/* 2. Controls */}
      <Pagination className="mx-0 w-auto">
        <PaginationContent className="flex items-center gap-1">
          {/* First Page */}
          <PaginationItem>
            <PaginationFirst
              onClick={() => onPageChange(1)}
              disabled={currentPage <= 1}
            />
          </PaginationItem>

          {/* Previous Page */}
          <PaginationItem>
            <PaginationPrevious
              onClick={() => onPageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage <= 1}
            />
          </PaginationItem>

          {/* Numbered Page Buttons or Status */}
          {pages.map((item, idx) => {
            if (item === "ellipsis-start" || item === "ellipsis-end") {
              return (
                <PaginationItem key={`${item}-${idx}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              );
            }

            const pageNum = Number(item);
            return (
              <PaginationItem key={pageNum}>
                <PaginationLink
                  isActive={pageNum === currentPage}
                  onClick={() => onPageChange(pageNum)}
                >
                  {pageNum}
                </PaginationLink>
              </PaginationItem>
            );
          })}

          {/* Next Page */}
          <PaginationItem>
            <PaginationNext
              onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage >= totalPages}
            />
          </PaginationItem>

          {/* Last Page */}
          <PaginationItem>
            <PaginationLast
              onClick={() => onPageChange(totalPages)}
              disabled={currentPage >= totalPages}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
