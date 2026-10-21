import { Suspense } from "react";
import { Metadata } from "next";
import { Plus } from "lucide-react";
import NoticeSkeleton from "@/components/dashboard/notice/NoticeSkeleton";
import { getNoticesForAdmin, getNoticesForSignatory } from "@/lib/services/notice";
import NoticeTableList from "@/components/dashboard/notice/NoticeTableList";
import SearchInput from "@/components/ui/SearchInput";
import Button from "@/components/ui/Button"; // ⭐️ আপনার রিইউজেবল Button কম্পোনেন্ট
import { verifyRole } from "@/lib/auth";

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

  return (
    <div className="space-y-8 max-w-7xl mx-auto p-4 sm:p-6">
      {/* Top Header with Title, SearchBar & Create Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-(--text-primary) flex items-center gap-2.5">
          Notice Management
        </h1>

        <div className="flex items-center gap-3">
          {/* SearchBar Component */}
          <SearchInput
            initialValue={searchQuery}
            placeholder="Search notices..."
            paramName="search"
          />

          {/* ⭐️ Reusable Button Component with href */}
          <Button
            href="/dashboard/notice/create"
            variant="primary"
            size="sm"
          >
            <Plus size={15} />
            Create Notice
          </Button>
        </div>
      </div>

      {/* Suspense Async Data Streaming */}
      <Suspense fallback={<NoticeSkeleton />}>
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