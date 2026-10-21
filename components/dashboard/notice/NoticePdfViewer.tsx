"use client";

import { Calendar, Download } from "lucide-react";
import { motion } from "framer-motion";

interface NoticeDetails {
  noticeId: string;
  subject: string;
  noticeUrl?: string | null;
  updatedAt?: string | Date;
  createdAt?: string | Date;
}

export default function NoticePdfViewer({ notice }: { notice: NoticeDetails }) {
  const rawDate = notice.updatedAt || notice.createdAt;
  const formattedDate = rawDate
    ? new Date(rawDate).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "N/A";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="space-y-4 sm:space-y-6 w-full max-w-6xl mx-auto px-2 sm:px-0"
    >
      {/* Top Header (Minimal Clean Title & Date) */}
      <div className="text-center space-y-2 py-2">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-(--text-primary) tracking-tight leading-snug px-2">
          {notice.subject}
        </h1>

        <div className="inline-flex items-center justify-center gap-1.5 text-xs text-(--text-muted) font-mono">
          <Calendar size={13} className="text-(--text-secondary)" />
          <span>Published: {formattedDate}</span>
        </div>
      </div>

      {/* ⭐️ Fully Responsive PDF Viewer Frame */}
      <motion.div
        initial={{ opacity: 0, scale: 0.99 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="rounded-xl overflow-hidden w-full shadow-md bg-neutral-900 border border-(--border-color)"
      >
        {notice.noticeUrl ? (
          /* মোবাইলে min-h-[500px] এবং পিসিতে min-h-[750px] যা যেকোনো স্ক্রিন সাইজের জন্য নিখুঁত */
          <div className="w-full h-[70vh] sm:h-[80vh] min-h-[500px] sm:min-h-[750px] relative">
            <iframe
              src={`${notice.noticeUrl}#zoom=PageFit&toolbar=1&navpanes=0`}
              className="w-full h-full border-0"
              title={notice.subject}
            />
          </div>
        ) : (
          <div className="p-12 sm:p-16 text-center text-xs text-(--text-muted) bg-(--card-bg)">
            No PDF attachment available for this notice.
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}