import "server-only";
import { prisma } from "@/lib/prisma"; // <- adjust to your Prisma client export

/**
 * Dashboard overview data layer.
 * One function per UI section, so each section streams inside its own <Suspense>.
 * Each function runs its queries in parallel with Promise.all.
 */

export type Role = "ADMIN" | "MODERATOR" | "MEMBER";

const DAY = 86_400_000;
const TZ = "Asia/Dhaka";

/** Year / month / day of a date as seen in Dhaka (server runs in UTC). */
export function dhakaParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  return { year: get("year"), month: get("month"), day: get("day") };
}

/* ───────────── Everyone ───────────── */

/** Active posts in active committees, e.g. "Executive 2026, General Secretary". */
export async function getCurrentPosts(userId: string) {
  return prisma.userPost.findMany({
    where: { userId, status: "ACTIVE", committee: { status: "ACTIVE" } },
    orderBy: { committee: { year: "desc" } },
    select: {
      post: { select: { postId: true, postTitle: true } },
      committee: { select: { type: true, year: true } },
    },
  });
}

export type AttentionItem = {
  key: string;
  message: string;
  href: string;
  level: "high" | "normal";
};

const count = (n: number, word: string) =>
  `${n} ${word}${n === 1 ? "" : "s"}`;

export async function getNeedsAttention(
  role: Role,
  userId: string,
): Promise<AttentionItem[]> {
  const staff = role !== "MEMBER";
  const now = new Date();
  const in7Days = new Date(now.getTime() + 7 * DAY);

  const [
    pendingSignatures,
    draftsNoBanner,
    soonNoSponsor,
    unconfirmedSponsors,
    completedNoPhotos,
  ] = await Promise.all([
    // Notices issued in this user's name that they haven't approved yet
    prisma.notice.count({
      where: { signatoryId: userId, isSignatoryApproved: false },
    }),
    staff
      ? prisma.events.count({
          where: {
            status: "DRAFT",
            OR: [{ cardBannerUrl: null }, { detailBannerUrl: null }],
          },
        })
      : 0,
    staff
      ? prisma.events.count({
          where: {
            status: "PUBLISHED",
            startDate: { gte: now, lte: in7Days },
            eventSponsors: { none: { isPublic: true } },
          },
        })
      : 0,
    staff
      ? prisma.eventSponsor.count({
          where: {
            isPublic: false,
            event: { status: { in: ["DRAFT", "PUBLISHED"] } },
          },
        })
      : 0,
    staff
      ? prisma.events.count({
          where: { status: "COMPLETED", galleries: { none: {} } },
        })
      : 0,
  ]);

  const items: AttentionItem[] = [];
  if (pendingSignatures > 0)
    items.push({
      key: "signatures",
      message: `${count(pendingSignatures, "notice")} waiting for your signature`,
      href: "/dashboard/notice",
      level: "high",
    });
  if (draftsNoBanner > 0)
    items.push({
      key: "banners",
      message: `${count(draftsNoBanner, "draft event")} missing a banner`,
      href: "/dashboard/events",
      level: "normal",
    });
  if (soonNoSponsor > 0)
    items.push({
      key: "soon-no-sponsor",
      message: `${count(soonNoSponsor, "event")} starting within 7 days with no confirmed sponsor`,
      href: "/dashboard/sponsors",
      level: "normal",
    });
  if (unconfirmedSponsors > 0)
    items.push({
      key: "unconfirmed",
      message: `${count(unconfirmedSponsors, "sponsor")} added but not confirmed yet`,
      href: "/dashboard/sponsors",
      level: "normal",
    });
  if (completedNoPhotos > 0)
    items.push({
      key: "no-photos",
      message: `${count(completedNoPhotos, "completed event")} without gallery photos`,
      href: "/dashboard/gallery",
      level: "normal",
    });
  return items;
}

export async function getRecentEvents(limit = 5) {
  return prisma.events.findMany({
    orderBy: { startDate: "desc" },
    take: limit,
    select: {
      eventId: true,
      slug: true,
      title: true,
      type: true,
      startDate: true,
      status:true,
      vanue: true, // field name as spelled in the schema
    },
  });
}

export async function getCalendarData(staff: boolean, ym?: string) {
  const now = dhakaParts(new Date());
  const m = ym?.match(/^(\d{4})-(0[1-9]|1[0-2])$/);
  const year = m ? Number(m[1]) : now.year;
  const month = m ? Number(m[2]) : now.month;

  const from = new Date(Date.UTC(year, month - 1, 1) - DAY);
  const to = new Date(Date.UTC(year, month, 1) + DAY);

  // 1. Fetch Events
  const rawEvents = await prisma.events.findMany({
    where: {
      startDate: { gte: from, lt: to },
      status: staff ? { not: "CANCELLED" } : { in: ["PUBLISHED", "COMPLETED"] },
    },
    orderBy: { startDate: "asc" },
    select: {
      eventId: true,
      slug: true,
      title: true,
      status: true,
      startDate: true,
    },
  });

  // 2. Fetch Notices
  const rawNotices = await prisma.notice.findMany({
    where: {
      createdAt: { gte: from, lt: to },
      ...(staff ? {} : { isPublic: true }),
    },
    orderBy: { createdAt: "asc" },
    select: {
      noticeId: true,
      subject: true,
      shortName: true,
      createdAt: true,
      isPublic: true,
    },
  });

  // Filter exact Dhaka month
  const events = rawEvents.filter((e) => {
    const p = dhakaParts(e.startDate!);
    return p.year === year && p.month === month;
  });

  const notices = rawNotices.filter((n) => {
    const p = dhakaParts(n.createdAt);
    return p.year === year && p.month === month;
  });

  return {
    year,
    month,
    events,
    notices,
    isCurrent: year === now.year && month === now.month,
  };
}
/* ───────────── Admin + Moderator ───────────── */

export async function getContentStats() {
  const [
    events,
    publishedEvents,
    draftEvents,
    notices,
    unapprovedNotices,
    galleryPhotos,
    sponsors,
  ] = await Promise.all([
    prisma.events.count(),
    prisma.events.count({ where: { status: "PUBLISHED" } }),
    prisma.events.count({ where: { status: "DRAFT" } }),
    prisma.notice.count(),
    prisma.notice.count({ where: { isSignatoryApproved: false } }),
    prisma.gallery.count(),
    prisma.sponsor.count(),
  ]);
  return {
    events,
    publishedEvents,
    draftEvents,
    notices,
    unapprovedNotices,
    galleryPhotos,
    sponsors,
  };
}

export async function getRecentNotices(limit = 6) {
  return prisma.notice.findMany({
    orderBy: { updatedAt: "desc" }, // updatedAt >= createdAt, so this is "latest activity"
    take: limit,
    select: {
      noticeId: true,
      subject: true,
      shortName: true,
      isPublic: true,
      isSignatoryApproved: true,
      createdAt: true,
      updatedAt: true,
      committee: { select: { type: true, year: true } },
    },
  });
}

export async function getEventStatusSummary() {
  const rows = await prisma.events.groupBy({
    by: ["status"],
    _count: { _all: true },
  });
  const summary = { DRAFT: 0, PUBLISHED: 0, COMPLETED: 0, CANCELLED: 0 };
  for (const r of rows) summary[r.status] = r._count._all;
  return summary;
}

export async function getEventsPerMonth() {
  const { year } = dhakaParts(new Date());
  const rows = await prisma.events.findMany({
    where: {
      status: { in: ["PUBLISHED", "COMPLETED"] },
      startDate: {
        gte: new Date(Date.UTC(year, 0, 1) - DAY),
        lt: new Date(Date.UTC(year + 1, 0, 1) + DAY),
      },
    },
    select: { startDate: true },
  });

  const counts = Array<number>(12).fill(0);
  for (const r of rows) {
    const p = dhakaParts(r.startDate!);
    if (p.year === year) counts[p.month - 1]++;
  }
  return { year, counts, currentMonth: dhakaParts(new Date()).month };
}

const TIER_ORDER = ["TITLE", "PLATINUM", "GOLD", "SILVER", "BRONZE", "PARTNER"];

export async function getSponsorSnapshot() {
  const live = { event: { status: { not: "CANCELLED" as const } } };
  const [byTier, confirmed, pending] = await Promise.all([
    prisma.eventSponsor.groupBy({
      by: ["tier"],
      where: live,
      _count: { _all: true },
    }),
    prisma.eventSponsor.count({ where: { ...live, isPublic: true } }),
    prisma.eventSponsor.count({ where: { ...live, isPublic: false } }),
  ]);

  const tiers = byTier
    .map((r) => ({ tier: r.tier ?? "NO_TIER", count: r._count._all }))
    .sort(
      (a, b) =>
        (TIER_ORDER.indexOf(a.tier) + 1 || 99) -
        (TIER_ORDER.indexOf(b.tier) + 1 || 99),
    );
  return { tiers, confirmed, pending };
}

export async function getRecentGallery(limit = 6) {
  return prisma.gallery.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    select: { galleryId: true, imageUrl: true, caption: true },
  });
}

/* ───────────── Admin only ───────────── */

export async function getPeopleStats() {
  const [users, activeUsers, activeCommittees, setting] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { status: "ACTIVE" } }),
    prisma.committee.count({ where: { status: "ACTIVE" } }),
    prisma.systemSetting.findFirst({ select: { isMembershipOpen: true } }),
  ]);
  return {
    users,
    activeUsers,
    activeCommittees,
    isMembershipOpen: setting?.isMembershipOpen ?? false,
  };
}

export async function getAdminChecks() {
  const { year } = dhakaParts(new Date());
  const [deactivatedUsers, expiredCommittees, unassignedPosts] =
    await Promise.all([
      prisma.user.count({ where: { status: "DEACTIVATED" } }),
      // Year is over but the committee is still ACTIVE
      prisma.committee.count({
        where: { status: "ACTIVE", year: { lt: year } },
      }),
      // Active post in an active committee that nobody holds
      prisma.post.count({
        where: {
          status: "ACTIVE",
          committee: { status: "ACTIVE" },
          user_posts: { none: {} },
        },
      }),
    ]);
  return { deactivatedUsers, expiredCommittees, unassignedPosts };
}

export async function getMessagesChecklist() {
  const rows = await prisma.message.groupBy({
    by: ["role"],
    _count: { _all: true },
  });
  const has = (r: "CHAIRMAN" | "ADVISOR") =>
    rows.some((x) => x.role === r && x._count._all > 0);
  return { chairman: has("CHAIRMAN"), advisor: has("ADVISOR") };
}

/* ───────────── Account ───────────── */

export async function getAccountInfo(userId: string) {
  const user = await prisma.user.findUnique({
    where: { userId },
    select: { role: true, status: true, createdAt: true, session: true },
  });
  if (!user) return null;
  // Never pass the raw session id to the UI, only whether one exists
  return {
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
    hasSession: Boolean(user.session),
  };
}