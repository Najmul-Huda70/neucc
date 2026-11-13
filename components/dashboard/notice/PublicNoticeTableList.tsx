"use client";
import {
  DataTablePagination,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Bell, Calendar, Eye } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface NoticeItem {
  noticeId: string;
  subject: string;
  updatedAt?: string | Date;
  createdAt?: string | Date;
}

export default function PublicNoticeTableList({
  notices,
}: {
  notices: NoticeItem[];
}) {
  const [pageIndex, setPageIndex] = useState<number>(0);
  const [pageSize, setPageSize] = useState<number>(10);

  // কারেন্ট পেজের নোটিশ ফিল্টার
  const currentNotices = useMemo(() => {
    const startIndex = pageIndex * pageSize;
    return notices.slice(startIndex, startIndex + pageSize);
  }, [notices, pageIndex, pageSize]);

  if (notices.length === 0) {
    return (
      <Empty className="border border-dashed border-(--border-color) rounded-xl p-8 sm:p-12 text-center bg-(--card-bg)">
        <EmptyMedia variant="icon">
          <Bell className="h-6 w-6 text-(--text-muted)" />
        </EmptyMedia>
        <EmptyHeader>
          <EmptyTitle>No Notices Found</EmptyTitle>
          <EmptyDescription>
            There are currently no public notices released.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="space-y-4 w-full">
      {/* Container with AnimatePresence for Smooth Page Transition */}
      <div className="border border-(--border-color) rounded-md bg-(--card-bg) shadow-xs overflow-hidden w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={pageIndex}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
          >
            {/* Desktop / Tablet Table View */}
            <div className="hidden sm:block overflow-x-auto w-full">
              <Table className="w-full text-left text-xs">
                <TableHeader className="bg-(--btn-secondary-bg) border-b border-(--border-color)">
                  <TableRow className="border-b border-(--border-color) hover:bg-transparent">
                    <TableHead className="p-3.5 md:p-4 w-32 md:w-36 text-(--text-secondary) font-semibold uppercase tracking-wider">
                      Published Date
                    </TableHead>
                    <TableHead className="p-3.5 md:p-4 text-(--text-secondary) font-semibold uppercase tracking-wider">
                      Title
                    </TableHead>
                    <TableHead className="p-3.5 md:p-4 w-28 md:w-32 text-right text-(--text-secondary) font-semibold uppercase tracking-wider">
                      Download/View
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-(--border-color)">
                  {currentNotices.map((notice) => {
                    const rawDate = notice.updatedAt || notice.createdAt;
                    const formattedDate = rawDate
                      ? new Date(rawDate).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })
                      : "N/A";

                    return (
                      <TableRow
                        key={notice.noticeId}
                        className="hover:bg-(--card-hover) transition-colors border-b border-(--border-color)"
                      >
                        <TableCell className="p-3.5 md:p-4 font-mono text-(--text-muted) whitespace-nowrap text-xs">
                          {formattedDate}
                        </TableCell>

                        <TableCell className="p-3.5 md:p-4 font-medium text-(--text-primary) max-w-xs sm:max-w-md md:max-w-lg lg:max-w-xl truncate">
                          {notice.subject}
                        </TableCell>

                        <TableCell className="p-3.5 md:p-4 text-right whitespace-nowrap">
                          <Link
                            href={`/notice/${notice.noticeId}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-(--btn-primary-bg) text-(--btn-primary-text) text-[11px] font-medium hover:bg-(--btn-primary-hover) active:scale-[0.98] transition-all shadow-2xs"
                          >
                            <Eye size={13} />
                            Details
                          </Link>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Mobile Stacked Card View */}
            <div className="sm:hidden divide-y divide-(--border-color)">
              {currentNotices.map((notice) => {
                const rawDate = notice.updatedAt || notice.createdAt;
                const formattedDate = rawDate
                  ? new Date(rawDate).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })
                  : "N/A";

                return (
                  <div key={notice.noticeId} className="p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-(--text-muted) font-mono">
                      <div className="flex items-center gap-1.5">
                        <Calendar
                          size={12}
                          className="text-(--text-secondary)"
                        />
                        <span>{formattedDate}</span>
                      </div>
                    </div>

                    <p className="text-xs font-medium text-(--text-primary) line-clamp-2 leading-relaxed">
                      {notice.subject}
                    </p>

                    <div className="pt-1 flex justify-end">
                      <Link
                        href={`/dashboard/notice/${notice.noticeId}/view`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-(--btn-primary-bg) text-(--btn-primary-text) text-[11px] font-medium hover:bg-(--btn-primary-hover) active:scale-[0.98] transition-all shadow-2xs"
                      >
                        <Eye size={13} />
                        Details
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Reusable Data Table Pagination */}
      {notices.length > 0 && (
        <DataTablePagination
          pageIndex={pageIndex}
          pageSize={pageSize}
          totalCount={notices.length}
          pageSizeOptions={[10, 25, 50]}
          itemLabel="notices"
          onPageChange={setPageIndex}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize);
            setPageIndex(0);
          }}
        />
      )}
    </div>
  );
}