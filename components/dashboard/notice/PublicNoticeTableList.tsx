"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Bell, Calendar, Eye } from "lucide-react";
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
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10;

  // মোট পেজ সংখ্যা হিসাব
  const totalPages = Math.ceil(notices.length / itemsPerPage);

  // কারেন্ট পেজের ১০টি নোটিশ ফিল্টার
  const currentNotices = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return notices.slice(startIndex, startIndex + itemsPerPage);
  }, [notices, currentPage, itemsPerPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  if (notices.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="border border-dashed border-(--border-color) rounded-xl p-8 sm:p-12 text-center bg-(--card-bg)"
      >
        <Bell className="mx-auto h-8 w-8 text-(--text-muted) mb-3 opacity-60" />
        <h3 className="text-sm font-semibold text-(--text-primary)">
          No Notices Found
        </h3>
        <p className="text-xs text-(--text-muted) mt-1">
          There are currently no public notices released.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4 w-full">
      {/* Container with AnimatePresence for Smooth Page Transition */}
      <div className="border border-(--border-color) rounded-md bg-(--card-bg) shadow-xs overflow-hidden w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
          >
            {/* Desktop / Tablet Table View */}
            <div className="hidden sm:block overflow-x-auto w-full">
              <table className="w-full text-left text-xs text-(--text-primary)">
                <thead className="bg-(--btn-secondary-bg) border-b border-(--border-color) text-(--text-secondary) font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="p-3.5 md:p-4 w-32 md:w-36">Published Date</th>
                    <th className="p-3.5 md:p-4">Title</th>
                    <th className="p-3.5 md:p-4 w-28 md:w-32 text-right">
                      Download/View
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-(--border-color)">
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
                      <tr
                        key={notice.noticeId}
                        className="hover:bg-(--card-hover) transition-colors"
                      >
                        <td className="p-3.5 md:p-4 font-mono text-(--text-muted) whitespace-nowrap text-xs">
                          {formattedDate}
                        </td>

                        <td className="p-3.5 md:p-4 font-medium text-(--text-primary) max-w-xs sm:max-w-md md:max-w-lg lg:max-w-xl truncate">
                          {notice.subject}
                        </td>

                        <td className="p-3.5 md:p-4 text-right whitespace-nowrap">
                          <Link
                            href={`/notice/${notice.noticeId}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-(--btn-primary-bg) text-(--btn-primary-text) text-[11px] font-medium hover:bg-(--btn-primary-hover) active:scale-[0.98] transition-all shadow-2xs"
                          >
                            <Eye size={13} />
                            Details
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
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

      {/* Responsive Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs text-(--text-muted)">
          <div className="text-center sm:text-left text-[11px] sm:text-xs">
            Showing{" "}
            <span className="font-semibold text-(--text-primary)">
              {(currentPage - 1) * itemsPerPage + 1}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-(--text-primary)">
              {Math.min(currentPage * itemsPerPage, notices.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-(--text-primary)">
              {notices.length}
            </span>{" "}
            notices
          </div>

          <div className="flex items-center gap-1">
            {/* Previous Button */}
            <button
              onClick={() => handlePageChange(Math.max(currentPage - 1, 1))}
              disabled={currentPage === 1}
              className="inline-flex items-center justify-center p-1.5 rounded-md border border-(--input-border) bg-(--card-bg) text-(--text-primary) hover:bg-(--card-hover) disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              title="Previous Page"
            >
              <ChevronLeft size={15} />
            </button>

            {/* Page Numbers */}
            <div className="flex items-center gap-1 px-1">
              {[...Array(totalPages)].map((_, index) => {
                const pageNum = index + 1;
                const isActive = currentPage === pageNum;
                return (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`h-7 w-7 rounded-md text-[11px] font-semibold transition-all ${
                      isActive
                        ? "bg-(--active-tab-bg) text-(--active-tab-text) border border-(--btn-primary-bg)/30 shadow-2xs"
                        : "text-(--text-primary) hover:bg-(--card-hover)"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            {/* Next Button */}
            <button
              onClick={() =>
                handlePageChange(Math.min(currentPage + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className="inline-flex items-center justify-center p-1.5 rounded-md border border-(--input-border) bg-(--card-bg) text-(--text-primary) hover:bg-(--card-hover) disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              title="Next Page"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}