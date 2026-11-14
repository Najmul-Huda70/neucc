import {
  Button,
  SearchInput,
} from "@/components/ui";
import { Suspense } from "react";
import { Metadata } from "next";
import { Plus } from "lucide-react";
import NoticeSkeleton from "@/components/dashboard/notice/NoticeSkeleton";
import { getNoticesForAdmin, getNoticesForSignatory } from "@/lib/services/notice";
import NoticeTableList from "@/components/dashboard/notice/NoticeTableList";
import PageHeader from "@/components/dashboard/PageHeader";
import { verifyRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// SEO Metadata
export const metadata: Metadata = {
  title: "Notice Management | NEU Computer Club",
  description: "Manage, approve, and publish official club notices.",
};

// Dynamic Server Component
export const revalidate = 0;

interface NoticePageProps {
  searchParams: Promise<{ search?: string }>;
}

export default async function NoticePage({ searchParams }: NoticePageProps) {
  const resolvedSearchParams = await searchParams;
  const searchQuery = resolvedSearchParams.search || "";
  const totalNotices = await prisma.notice.count();

  return (
    <div className="space-y-6">
      {/* Top Header with Breadcrumbs, SearchInput, and Create Notice Button */}
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2.5">
            <span>Notice Management</span>
            <span className="inline-flex items-center justify-center px-2.5 py-0.5 text-xs sm:text-sm font-semibold rounded-full bg-(--stat-card-bg) text-(--text-secondary) border border-(--border-color) shadow-2xs">
              {totalNotices}
            </span>
          </span>
        }
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Notices" },
        ]}
        action={
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <SearchInput
              initialValue={searchQuery}
              placeholder="Search notices..."
              paramName="search"
            />
            <Button
              href="/dashboard/notice/create"
              variant="primary"
              size="sm"
              className="shrink-0"
            >
              <Plus size={15} />
              Create Notice
            </Button>
          </div>
        }
      />

      {/* Suspense Async Data Streaming */}
      <Suspense key={searchQuery} fallback={<NoticeSkeleton />}>
        <NoticeContentSection searchQuery={searchQuery} />
      </Suspense>
    </div>
  );
}

// Data Fetching Async Sub-Component
async function NoticeContentSection({ searchQuery }: { searchQuery: string }) {
  // ১. ইউজারের রোল চেক করা
  const auth = await verifyRole(["ADMIN", "MODERATOR", "MEMBER"]);
  const userRole = auth.user?.role;
  const isAdmin = userRole === "ADMIN";

  // ২. রোলের ওপর ভিত্তি করে এবং সার্চ কুয়েরি সহ ফাংশন কল করা
  const noticeRes = isAdmin
    ? await getNoticesForAdmin()
    : await getNoticesForSignatory();

  const rawNotices = noticeRes.success ? (noticeRes as any).data || [] : [];

  // ৩. সার্চ ফিল্টার ফলব্যাক
  const notices = searchQuery
    ? rawNotices.filter(
      (n: any) =>
        n.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.shortName?.toLowerCase().includes(searchQuery.toLowerCase())
    )
    : rawNotices;

  return (
    <div className="space-y-6">
      {/* সিঙ্গল টেবিল রেন্ডার */}
      <NoticeTableList
        notices={notices}
        isSignatoryView={!isAdmin}
      />
    </div>
  );
}
