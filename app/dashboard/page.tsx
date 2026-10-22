import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth"; // returns { userId, name, role } | null
import OverviewHeader from "@/components/dashboard/overview/OverviewHeader";
import {
  BlockSkeleton,
  ChipsSkeleton,
  ListCardSkeleton,
  StatGridSkeleton,
} from "@/components/dashboard/overview/skeletons";
import {
  ContentStats,
  NeedsAttention,
  PeopleStats,
  PostChips,
  QuickActions,
  RecentNoticesTable,
  RecentUpcomingEvents,
} from "@/components/dashboard/overview/sections";
import {
  AccountCard,
  AdminChecks,
  MessagesChecklist,
  MiniCalendar,
  RecentGallery,
  SponsorSnapshot,
} from "@/components/dashboard/overview/widgets";
import type { Role } from "@/lib/services/overview";

// Private area: keep it out of search engines, but give it a proper title.
export const metadata: Metadata = {
  title: "Overview",
  description: "Your dashboard overview.",
  robots: { index: false, follow: false },
};

/* ───────────── Role views ───────────── */

function StaffView({
  role,
  userId,
  month,
}: {
  role: Role;
  userId: string;
  month?: string; // "YYYY-MM" from the URL
}) {
  const isAdmin = role === "ADMIN";

  return (
    <>
      {/* 1. Attention banner (pending signature is highlighted inside) */}
      <Suspense fallback={<BlockSkeleton className="h-28" />}>
        <NeedsAttention role={role} userId={userId} />
      </Suspense>

      {/* 2. Stat cards + quick buttons */}
      {isAdmin && (
        <Suspense fallback={<StatGridSkeleton />}>
          <PeopleStats />
        </Suspense>
      )}
      <Suspense fallback={<StatGridSkeleton />}>
        <ContentStats />
      </Suspense>
      <QuickActions role={role} />

      {/* 3. Recent notices */}
      <Suspense fallback={<ListCardSkeleton rows={6} />}>
        <RecentNoticesTable />
      </Suspense>

      {/* 4. Upcoming events */}
      <Suspense fallback={<ListCardSkeleton />}>
        <RecentUpcomingEvents staff />
      </Suspense>
      {/* 5. Event status + calendar */}
     
        <Suspense key={month} fallback={<BlockSkeleton />}>
          <MiniCalendar staff ym={month} />
        </Suspense>
      
      {/* 6. Recent gallery */}
      <Suspense fallback={<BlockSkeleton />}>
        <RecentGallery />
      </Suspense>

      {/* 7. Admin: sponsor snapshot, then management cards.
             Moderator: sponsor snapshot beside the account card. */}
      {isAdmin ? (
        <>
          <Suspense fallback={<BlockSkeleton />}>
            <SponsorSnapshot />
          </Suspense>
          <div className="grid gap-6 lg:grid-cols-3">
            <Suspense fallback={<BlockSkeleton className="h-40" />}>
              <AdminChecks />
            </Suspense>
            <Suspense fallback={<BlockSkeleton className="h-40" />}>
              <MessagesChecklist />
            </Suspense>
            <Suspense fallback={<BlockSkeleton className="h-40" />}>
              <AccountCard userId={userId} />
            </Suspense>
          </div>
        </>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Suspense fallback={<BlockSkeleton />}>
            <SponsorSnapshot />
          </Suspense>
          <Suspense fallback={<BlockSkeleton className="h-40" />}>
            <AccountCard userId={userId} />
          </Suspense>
        </div>
      )}
    </>
  );
}

function MemberView({
  userId,
  month,
}: {
  userId: string;
  month?: string; // "YYYY-MM" from the URL
}) {
  return (
    <>
      <Suspense fallback={<BlockSkeleton className="h-20" />}>
        <NeedsAttention role="MEMBER" userId={userId} />
      </Suspense>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Suspense fallback={<ListCardSkeleton />}>
            <RecentUpcomingEvents staff={false} />
          </Suspense>
        </div>
        <div className="lg:col-span-2">
          <Suspense key={month} fallback={<BlockSkeleton />}>
            <MiniCalendar staff={false} ym={month} />
          </Suspense>
        </div>
      </div>

      <div className="max-w-md">
        <Suspense fallback={<BlockSkeleton className="h-40" />}>
          <AccountCard userId={userId} />
        </Suspense>
      </div>
    </>
  );
}

/* ───────────── Page ───────────── */

export default async function DashboardOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const { month } = await searchParams;

  // 1. Role check first (cookie + JWT only, no heavy DB work)
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="space-y-6">
      {/* 2. Header shows instantly; the post chips stream in */}
      <OverviewHeader name={user.name}>
        <Suspense fallback={<ChipsSkeleton />}>
          <PostChips userId={user.userId} />
        </Suspense>
      </OverviewHeader>

      {/* 3. Role-wise layout, every section streams on its own */}
      {user.role === "MEMBER" ? (
        <MemberView userId={user.userId} month={month} />
      ) : (
        <StaffView role={user.role} userId={user.userId} month={month} />
      )}
    </div>
  );
}