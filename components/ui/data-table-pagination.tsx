"use client";

import React from "react";
import { Spinner } from "@/components/ui/spinner";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationFirst,
  PaginationPrevious,
  PaginationNext,
  PaginationLast,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface DataTablePaginationProps {
  pageIndex: number; // 0-based
  pageSize: number;
  totalCount: number;
  totalPages?: number;
  pageSizeOptions?: number[];
  isPending?: boolean;
  itemLabel?: string;
  onPageChange: (newPageIndex: number) => void;
  onPageSizeChange: (newPageSize: number) => void;
  className?: string;
}

export function DataTablePagination({
  pageIndex,
  pageSize,
  totalCount,
  totalPages = Math.max(1, Math.ceil(totalCount / pageSize)),
  pageSizeOptions = [25, 50, 100],
  isPending = false,
  itemLabel = "items",
  onPageChange,
  onPageSizeChange,
  className,
}: DataTablePaginationProps) {
  const from = totalCount === 0 ? 0 : pageIndex * pageSize + 1;
  const to = Math.min((pageIndex + 1) * pageSize, totalCount);

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 pb-2 px-1 text-xs text-(--text-secondary) border-t border-(--border-color)",
        className
      )}
    >
      {/* Count Info & Pending State - Centered on mobile */}
      <div className="w-full sm:w-auto flex items-center justify-center sm:justify-start gap-2 text-center select-none">
        <span>
          Showing <strong className="text-(--text-primary)">{from}</strong> to{" "}
          <strong className="text-(--text-primary)">{to}</strong> of{" "}
          <strong className="text-(--text-primary)">{totalCount}</strong>{" "}
          {itemLabel}
        </span>
        {isPending && (
          <span className="inline-flex items-center gap-1.5 text-[11px] text-(--text-muted)">
            <Spinner size="xs" variant="primary" />
            Updating...
          </span>
        )}
      </div>

      {/* Page Size & Navigation Controls - Centered on mobile */}
      <div className="w-full sm:w-auto flex flex-col sm:flex-row items-center justify-center sm:justify-end gap-3 sm:gap-4">
        {/* Page Size Select */}
        <div className="flex items-center justify-center gap-2">
          <span className="text-xs select-none">Per page:</span>
          <Select
            value={String(pageSize)}
            onValueChange={(val) => onPageSizeChange(Number(val))}
          >
            <SelectTrigger className="h-8 w-[72px] px-2 py-1 text-xs">
              <SelectValue placeholder={String(pageSize)} />
            </SelectTrigger>
            <SelectContent>
              {pageSizeOptions.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Page Navigation */}
        <Pagination className="mx-0 w-auto">
          <PaginationContent className="flex items-center gap-1">
            <PaginationItem>
              <PaginationFirst
                onClick={() => onPageChange(0)}
                disabled={pageIndex <= 0 || isPending}
              />
            </PaginationItem>

            <PaginationItem>
              <PaginationPrevious
                onClick={() => onPageChange(Math.max(0, pageIndex - 1))}
                disabled={pageIndex <= 0 || isPending}
              />
            </PaginationItem>

            <PaginationItem>
              <span className="px-2 text-xs select-none font-medium whitespace-nowrap">
                Page{" "}
                <strong className="text-(--text-primary)">
                  {totalCount === 0 ? 0 : pageIndex + 1}
                </strong>{" "}
                of{" "}
                <strong className="text-(--text-primary)">
                  {Math.max(1, totalPages)}
                </strong>
              </span>
            </PaginationItem>

            <PaginationItem>
              <PaginationNext
                onClick={() => onPageChange(Math.min(totalPages - 1, pageIndex + 1))}
                disabled={pageIndex >= totalPages - 1 || isPending}
              />
            </PaginationItem>

            <PaginationItem>
              <PaginationLast
                onClick={() => onPageChange(Math.max(0, totalPages - 1))}
                disabled={pageIndex >= totalPages - 1 || isPending}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
