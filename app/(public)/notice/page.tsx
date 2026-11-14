import {
  TitleDescription,
} from "@/components/ui";
import { Suspense } from "react";
import { Metadata } from "next";
import { getCachedPublicNotices } from "@/lib/services/notice";
import PublicNoticeTableList from "@/components/dashboard/notice/PublicNoticeTableList";

// SEO Metadata
export const metadata: Metadata = {
  title: "Official Notices | NEU Computer Club",
  description:
    "Browse official notices, press releases, and announcements from NEU Computer Club.",
};

// Revalidate notice list every 5 minutes
export const revalidate = 300;

export default async function PublicNoticePage() {
  return (
    // ⭐️ min-h-[80vh] এবং সাইড প্যাডিং px-4 sm:px-6 lg:px-8 যুক্ত করা হলো
    <main className="min-h-[80vh] bg-(--bg-app) py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8">
        {/* ⭐️ Header Section */}
        <TitleDescription
          as="h2"
          title="Notice"
          description="Official announcements and notices published by NEU Computer Club."
          className="text-center pb-2 sm:pb-4"
          titleClassName="text-3xl sm:text-4xl font-bold tracking-tight"
          descClassName="max-w-lg mx-auto text-xs sm:text-sm"
        />

        {/* Suspense Streaming Data */}
        <Suspense fallback={<PublicNoticeSkeleton />}>
          <PublicNoticeContent />
        </Suspense>
      </div>
    </main>
  );
}

// Data Fetching Sub-Component
async function PublicNoticeContent() {
  const res = await getCachedPublicNotices();
  const notices = res.success ? res.data || [] : [];

  return <PublicNoticeTableList notices={notices} />;
}

// Skeleton Loading Component
function PublicNoticeSkeleton() {
  return (
    <div className="border border-(--border-color) rounded-xl bg-(--card-bg) p-4 space-y-4 shadow-xs animate-pulse">
      <div className="h-10 bg-(--bg-app) rounded-lg w-full" />
      <div className="space-y-3 pt-2">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="flex items-center justify-between gap-4 py-2 border-b border-(--border-color) last:border-0"
          >
            <div className="h-4 bg-(--bg-app) rounded w-20" />
            <div className="h-4 bg-(--bg-app) rounded w-1/2" />
            <div className="h-7 bg-(--bg-app) rounded-md w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}