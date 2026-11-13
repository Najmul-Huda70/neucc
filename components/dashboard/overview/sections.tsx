import {
  Button,
} from "@/components/ui";
import Link from "next/link";
import {
  Users,
  UserCheck,
  Landmark,
  DoorOpen,
  CalendarDays,
  Megaphone,
  Images,
  Handshake,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
} from "lucide-react";
import {
  getPeopleStats,
  getContentStats,
  getRecentNotices,
  getCurrentPosts,
  getNeedsAttention,
  type Role,
  getRecentEvents,
} from "@/lib/services/overview";
import {
  Badge,
  EmptyState,
  SectionCard,
  StatCard,
  eventLink,
  formatDate,
  titleCase,
} from "./ui";

/* ───────────── Welcome ───────────── */

export async function PostChips({ userId }: { userId: string }) {
  const posts = await getCurrentPosts(userId);
  if (posts.length === 0)
    return (
      <p className="text-sm text-(--text-muted)">
        You don&apos;t hold an active committee post.
      </p>
    );
  return (
    <ul className="flex flex-wrap gap-2">
      {posts.map((p) => (
        <li key={p.post.postId}>
          <span className="inline-flex items-center rounded-full bg-(--active-tab-bg) px-3 py-1 text-sm font-semibold text-(--active-tab-text)">
            {titleCase(p.committee.type)} {p.committee.year}, {p.post.postTitle}
          </span>
        </li>
      ))}
    </ul>
  );
}

/* ───────────── Needs attention ───────────── */

export async function NeedsAttention({
  role,
  userId,
}: {
  role: Role;
  userId: string;
}) {
  const items = await getNeedsAttention(role, userId);

  if (items.length === 0)
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-(--border-color) bg-(--success-bg) px-5 py-3.5 text-sm font-medium text-(--success-text)">
        <CheckCircle2 className="h-4 w-4" aria-hidden />
        Nothing needs your attention right now.
      </div>
    );

  return (
    <section
      aria-label="Needs attention"
      className="rounded-2xl border border-(--warning) bg-(--warning-bg) p-4"
    >
      <h2 className="mb-2 flex items-center gap-2 px-1 text-base font-semibold text-(--warning-text)">
        <AlertTriangle className="h-4 w-4" aria-hidden />
        Needs attention
      </h2>
      <ul className="space-y-1.5">
        {items.map((item) => (
          <li key={item.key}>
            <Link
              href={item.href}
              className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                item.level === "high"
                  ? "border border-(--text-important) bg-(--card-bg) font-semibold text-(--text-important)"
                  : "text-(--text-primary) hover:bg-(--card-bg)"
              }`}
            >
              {item.message}
              <ChevronRight className="h-4 w-4 shrink-0" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────────── Stats + quick buttons ───────────── */

export async function PeopleStats() {
  const s = await getPeopleStats();
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Total users" value={s.users} icon={Users} />
      <StatCard
        label="Active users"
        value={s.activeUsers}
        hint={`${s.users - s.activeUsers} not active`}
        icon={UserCheck}
        tone="success"
      />
      <StatCard
        label="Active committees"
        value={s.activeCommittees}
        icon={Landmark}
      />
      <StatCard
        label="Membership"
        value={s.isMembershipOpen ? "Open" : "Closed"}
        hint="Registration status"
        icon={DoorOpen}
        tone={s.isMembershipOpen ? "success" : "warning"}
      />
    </div>
  );
}

export async function ContentStats() {
  const s = await getContentStats();
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Events"
        value={s.events}
        hint={`${s.publishedEvents} published, ${s.draftEvents} draft`}
        icon={CalendarDays}
      />
      <StatCard
        label="Notices"
        value={s.notices}
        hint={
          s.unapprovedNotices > 0
            ? `${s.unapprovedNotices} waiting for approval`
            : "All approved"
        }
        icon={Megaphone}
        tone={s.unapprovedNotices > 0 ? "warning" : "default"}
      />
      <StatCard label="Gallery photos" value={s.galleryPhotos} icon={Images} />
      <StatCard label="Sponsors" value={s.sponsors} icon={Handshake} />
    </div>
  );
}

export function QuickActions({ role }: { role: Role }) {
  const links = [
    { label: "Manage events", href: "/dashboard/events" },
    { label: "Manage notices", href: "/dashboard/notice" },
    { label: "Manage gallery", href: "/dashboard/gallery" },
    { label: "Manage sponsors", href: "/dashboard/sponsors" },
    ...(role === "ADMIN"
      ? [
          { label: "Manage users", href: "/dashboard/users" },
          { label: "Manage committees", href: "/dashboard/committees" },
        ]
      : []),
  ];
  return (
    <nav aria-label="Quick actions" className="flex flex-wrap gap-2">
      {links.map((l) => (
        <Button key={l.href} href={l.href} variant="secondary" size="sm">
          {l.label}
        </Button>
      ))}
    </nav>
  );
}

/* ───────────── Notices (left) / Upcoming events (right) ───────────── */

export async function RecentNoticesTable() {
  const notices = await getRecentNotices();

  return (
    <SectionCard title="Recent Notices" href="/dashboard/notice">
      {notices.length === 0 ? (
        <EmptyState message="No notices yet." />
      ) : (
        <ul className="divide-y divide-(--border-color)">
          {notices.map((n) => {
            // Latest of createdAt / updatedAt
            const latestDate =
              n.updatedAt && new Date(n.updatedAt) > new Date(n.createdAt)
                ? n.updatedAt
                : n.createdAt;

            return (
              <li key={n.noticeId}>
                <Link
                  href={`/dashboard/notice/${n.noticeId}/view`}
                  className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 hover:bg-(--card-hover) transition-colors"
                >
                  {/* Left Side: Date Box & Notice Details */}
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Date Box using Theme Variables */}
                    <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-(--btn-secondary-bg) border border-(--border-color) leading-tight">
                      <span className="text-sm font-bold text-(--text-primary)">
                        {new Intl.DateTimeFormat("en-GB", {
                          day: "numeric",
                          timeZone: "Asia/Dhaka",
                        }).format(new Date(latestDate))}
                      </span>
                      <span className="text-[10px] text-(--text-muted) uppercase">
                        {new Intl.DateTimeFormat("en-GB", {
                          month: "short",
                          timeZone: "Asia/Dhaka",
                        }).format(new Date(latestDate))}
                      </span>
                    </span>

                    {/* Notice Subject & Subtitle Info */}
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-(--text-primary)">
                        {n.subject}
                      </span>
                      <span className="block truncate text-xs text-(--text-muted)">
                        {/* Brand Pine Teal for ShortName */}
                        <span className="font-mono font-bold text-(--text-secondary)">
                          {n.shortName}
                        </span>
                        {n.committee?.type && (
                          <>
                            {" "}
                            • {titleCase(n.committee.type)}{" "}
                            {n.committee.year}
                          </>
                        )}
                      </span>
                    </span>
                  </div>

                  {/* Right Side: Status Badges using Theme Palette */}
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    {!n.isSignatoryApproved ? (
                      <span className="text-[10px] font-medium px-2.5 py-0.5 rounded-full border bg-(--warning-bg) text-(--warning-text) border-(--warning)/20">
                        Pending
                      </span>
                    ) : n.isPublic ? (
                      <span className="text-[10px] font-medium px-2.5 py-0.5 rounded-full border bg-(--success-bg) text-(--success-text) border-(--success)/20">
                        Public
                      </span>
                    ) : (
                      <span className="text-[10px] font-medium px-2.5 py-0.5 rounded-full border bg-(--badge-bg) text-(--badge-text) border-(--badge-text)/20">
                        Approved
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}

export async function RecentUpcomingEvents({ staff }: { staff: boolean }) {
  const events = await getRecentEvents(5);
  const now = new Date();

  return (
    <SectionCard
      title="Recent Events"
      href={staff ? "/dashboard/events" : "/events"}
    >
      {events.length === 0 ? (
        <EmptyState message="No events found." />
      ) : (
        <ul className="divide-y divide-(--border-color)">
          {events.map((e) => {
            const eventDate = e.startDate ? new Date(e.startDate) : null;
            // ⭐️ Check if event date is in the future or past
            const isUpcoming = eventDate ? eventDate > now : false;

            return (
              <li key={e.eventId}>
                <Link
                  href={eventLink(e, staff)}
                  className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 hover:bg-(--card-hover) transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Date Badge */}
                    {eventDate ? (
                      <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-(--bg-subtle) leading-tight border border-(--border-color)">
                        <span className="text-base font-bold text-(--text-primary)">
                          {new Intl.DateTimeFormat("en-GB", {
                            day: "numeric",
                            timeZone: "Asia/Dhaka",
                          }).format(eventDate)}
                        </span>
                        <span className="text-xs text-(--text-muted) uppercase">
                          {new Intl.DateTimeFormat("en-GB", {
                            month: "short",
                            timeZone: "Asia/Dhaka",
                          }).format(eventDate)}
                        </span>
                      </span>
                    ) : (
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-(--bg-subtle) text-xs text-(--text-muted)">
                        N/A
                      </span>
                    )}

                    {/* Event Details */}
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-(--text-primary)">
                        {e.title}
                      </span>
                      <span className="block truncate text-xs text-(--text-muted)">
                        {titleCase(e.type)}
                        {e.vanue ? ` • ${e.vanue}` : ""}
                      </span>
                    </span>
                  </div>

                  {/* ⭐️ Status Badges (Draft/Published & Upcoming/Passed) */}
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    {/* Upcoming vs Passed Badge */}
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                        isUpcoming
                          ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400"
                          : "bg-gray-500/10 text-gray-500 border-gray-500/20"
                      }`}
                    >
                      {isUpcoming ? "Upcoming" : "Passed"}
                    </span>

                    {/* Draft / Published Status (If needed for staff/admin view) */}
                    {e.status && (
                      <span className="text-[10px] text-(--text-muted) font-mono uppercase tracking-wider">
                        {e.status}
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}