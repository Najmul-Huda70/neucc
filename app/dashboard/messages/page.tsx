import { Suspense } from "react";
import { Metadata } from "next";
import { getAllMessages } from "@/lib/services/messages";
import MessagesClient from "@/components/dashboard/messages/MessagesClient";
import PageHeader from "@/components/dashboard/PageHeader";

// Page Metadata for Dashboard SEO & Title
export const metadata: Metadata = {
  title: "Messages Management | Dashboard - NEUCC",
  description: "Manage chairperson remarks and advisor messages for Netrokona University Computer Club.",
};

// Force dynamic server rendering to ensure fresh data fetch on navigation
export const dynamic = "force-dynamic";
export const revalidate = 0;

// Loading Skeleton Component for Suspense Fallback
function MessagesSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <span>Messages</span>
            <span className="h-5 w-8 rounded-full bg-(--stat-card-bg) border border-(--border-color) animate-pulse" />
          </span>
        }
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Messages" },
        ]}
        action={
          <div className="h-9 w-32 rounded-md bg-(--stat-card-bg)" />
        }
      />

      <div className="flex flex-col items-center gap-8">
        {/* Chairman Skeleton */}
        <div className="w-full max-w-2xl h-64 rounded-2xl bg-(--stat-card-bg) border border-(--btn-secondary-border)" />

        {/* Advisors Skeleton Grid */}
        <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 rounded-2xl bg-(--stat-card-bg) border border-(--btn-secondary-border)"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// Server Component Wrapper for Data Fetching
async function MessagesContent() {
  const initialMessages = await getAllMessages();
  return <MessagesClient initialMessages={initialMessages} />;
}

export default function MessagesPage() {
  return (
    <div className="space-y-6">
      <Suspense fallback={<MessagesSkeleton />}>
        <MessagesContent />
      </Suspense>
    </div>
  );
}
