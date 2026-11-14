import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { unstable_cache } from "next/cache";
import { EventStatus, EventType } from "@/generated/prisma/enums";

// Shared Select Object for Public
export const publicEventSelect = {
  eventId: true,
  slug: true,
  title: true,
  type: true,
  shortDescription: true,
  cardBannerUrl: true,
  startDate: true,
  endDate: true,
  vanue: true,
  committee: {
    select: {
      type: true,
      year: true,
    },
  },
};
// Select Object for Dashboard Events
export const dashboardEventSelect = {
  eventId: true,
  slug: true,
  title: true,
  shortDescription: true,
  description: true,
  type: true,
  status: true,
  cardBannerUrl: true,
  detailBannerUrl: true,
  startDate: true,
  endDate: true,
  vanue: true,
  committeeId: true,
  committee: {
    select: {
      type: true,
      year: true,
    },
  },
};
export type DashboardEventsQuery = {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: EventStatus;
  type?: string;
};
export type PublicEventsQuery = {
  page?: number;
  pageSize?: number;
  type?: EventType;
  committeeId?: string;
};

// --- 1. Public Events Service ---
export async function getPublicEvents(params: PublicEventsQuery = {}) {
  const allPublishedEvents = await prisma.events.findMany({
    where: {
      status: EventStatus.PUBLISHED,
      ...(params.committeeId ? { committeeId: params.committeeId } : {}),
    },
    orderBy: { createdAt: "desc" },
    select: publicEventSelect,
  });

  const typeCounts: Record<string, number> = {
    ALL: allPublishedEvents.length,
    WORKSHOP: 0,
    SEMINAR: 0,
    CONFERENCE: 0,
    CONTEST: 0,
    OTHER: 0,
  };

  for (const e of allPublishedEvents) {
    if (e.type === "WORKSHOP") typeCounts.WORKSHOP++;
    else if (e.type === "SEMINAR") typeCounts.SEMINAR++;
    else if (e.type === "CONFERENCE") typeCounts.CONFERENCE++;
    else if (e.type === "CONTEST") typeCounts.CONTEST++;
    else if (e.type === "OTHER" || e.type === "ELECTION") typeCounts.OTHER++;
  }

  let items = allPublishedEvents;
  if (params.type) {
    if (params.type === "OTHER" || (params.type as string) === "OTHERS") {
      items = items.filter((e) => e.type === "OTHER" || e.type === "ELECTION");
    } else {
      items = items.filter((e) => e.type === params.type);
    }
  }

  return {
    items,
    typeCounts,
    total: allPublishedEvents.length,
    pagination: {
      page: 1,
      pageSize: items.length,
      total: allPublishedEvents.length,
      totalPages: 1,
    },
  };
}

// Cached Public Events for Home Page & Public Overview (15 Minutes Cache)
export const getCachedPublicEvents = unstable_cache(
  async () => getPublicEvents(),
  ["public-events-overview-cache"],
  {
    revalidate: 900, // 15 minutes
    tags: ["events", "public-events"],
  }
);

// --- 2. Public Single Event Service ---
export async function getPublicEventBySlug(slug: string) {
  const event = await prisma.events.findUnique({
    where: {
      slug,
      status: EventStatus.PUBLISHED,
    },
    select: {
      eventId: true,
      slug: true,
      title: true,
      type: true,
      shortDescription: true,
      description: true,
      cardBannerUrl: true,
      detailBannerUrl: true,
      startDate: true,
      endDate: true,
      vanue: true,
      status: true,
      committee: {
        select: {
          type: true,
          year: true,
        },
      },
      eventSponsors: {
        where: { isPublic: true },
        orderBy: { displayOrder: "asc" },
        select: {
          id: true,
          tier: true,
          displayOrder: true,
          sponsor: {
            select: {
              sponsorId: true,
              name: true,
              logoUrl: true,
              website: true,
            },
          },
        },
      },
      galleries: {
        where: { isPublic: true, isHero: false },
        orderBy: { createdAt: "asc" },
        select: {
          galleryId: true,
          imageUrl: true,
          caption: true,
          location: true,
          date: true,
          isPublic: true,
        },
      },
    },
  });

  if (!event) return null;

  const relatedEvents = await prisma.events.findMany({
    where: {
      eventId: { not: event.eventId },
      type: event.type,
      status: EventStatus.PUBLISHED,
    },
    orderBy: { createdAt: "desc" },
    take: 3,
    select: {
      eventId: true,
      slug: true,
      title: true,
      shortDescription: true,
      type: true,
      cardBannerUrl: true,
      startDate: true,
      endDate: true,
      vanue: true,
      committee: {
        select: {
          type: true,
          year: true,
        },
      },
    },
  });

  return {
    ...event,
    relatedEvents,
  };
}

/**
 * Deduplicated and cached single public event fetcher (15 minutes cache).
 * Uses React.cache() for per-request deduplication and unstable_cache for edge/server caching.
 */
export const getCachedPublicEventBySlug = cache(async (slug: string) => {
  return unstable_cache(
    async () => getPublicEventBySlug(slug),
    [`public-event-slug-${slug}`],
    {
      revalidate: 900, // 15 minutes
      tags: ["events", `event-${slug}`],
    }
  )();
});

// --- 3. Dashboard Single Event Service (All Statuses) ---
export async function getDashboardEventBySlug(slug: string) {
  const event = await prisma.events.findUnique({
    where: {
      slug, // 👈 status ফিল্টার সরানো হয়েছে যাতে DRAFT বা PUBLISHED সহ সকল ইভেন্ট ফেচ হয়
    },
    select: {
      eventId: true,
      slug: true,
      title: true,
      type: true,
      shortDescription: true,
      description: true,
      cardBannerUrl: true,
      detailBannerUrl: true,
      startDate: true,
      endDate: true,
      vanue: true,
      status: true,
      committeeId: true,
      committee: {
        select: {
          committeeId: true,
          type: true,
          year: true,
          status: true,
        },
      },
      eventSponsors: {
        orderBy: { displayOrder: "asc" },
        select: {
          id: true,
          tier: true,
          displayOrder: true,
          isPublic: true,
          sponsor: {
            select: {
              sponsorId: true,
              name: true,
              logoUrl: true,
              website: true,
            },
          },
        },
      },
      galleries: {
        orderBy: { createdAt: "asc" },
        select: {
          galleryId: true,
          imageUrl: true,
          caption: true,
          location: true,
          date: true,
          isPublic: true,
          isHero: true,
        },
      },
    },
  });

  if (!event) return null;

  return event;
}
// --- Dashboard Management Service with Server-Side Type Filtering & Counts ---
export async function getAllEventsForDashboard(params: DashboardEventsQuery = {}) {
  const allDashboardEvents = await prisma.events.findMany({
    orderBy: { createdAt: "desc" },
    select: dashboardEventSelect,
  });

  const typeCounts: Record<string, number> = {
    ALL: allDashboardEvents.length,
    WORKSHOP: 0,
    SEMINAR: 0,
    CONFERENCE: 0,
    CONTEST: 0,
    OTHER: 0,
  };

  for (const e of allDashboardEvents) {
    if (e.type === "WORKSHOP") typeCounts.WORKSHOP++;
    else if (e.type === "SEMINAR") typeCounts.SEMINAR++;
    else if (e.type === "CONFERENCE") typeCounts.CONFERENCE++;
    else if (e.type === "CONTEST") typeCounts.CONTEST++;
    else if (e.type === "OTHER" || e.type === "ELECTION") typeCounts.OTHER++;
  }

  let items = allDashboardEvents;
  if (params.type && params.type !== "ALL") {
    if (params.type === "OTHER" || params.type === "OTHERS") {
      items = items.filter((e) => e.type === "OTHER" || e.type === "ELECTION");
    } else {
      items = items.filter((e) => e.type === params.type);
    }
  }

  if (params.search) {
    const q = params.search.toLowerCase().trim();
    items = items.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        (e.shortDescription && e.shortDescription.toLowerCase().includes(q))
    );
  }

  return {
    items,
    typeCounts,
    total: allDashboardEvents.length,
    pagination: {
      page: 1,
      pageSize: items.length,
      total: allDashboardEvents.length,
      totalPages: 1,
    },
  };
}

/**
 * Cached distinct published event types for public pages (e.g. Sponsors page).
 * Revalidated every 30 minutes or on event revalidation.
 */
export const getCachedPublishedEventTypes = unstable_cache(
  async () => {
    try {
      const distinctEvents = await prisma.events.findMany({
        where: { status: { in: ["PUBLISHED"] } },
        select: { type: true },
        distinct: ["type"],
      });
      return distinctEvents.map((e) => e.type);
    } catch (error) {
      console.error("Error fetching published event types:", error);
      return [];
    }
  },
  ["published-event-types-cache"],
  {
    revalidate: 1800, // 30 minutes
    tags: ["events"],
  }
);
