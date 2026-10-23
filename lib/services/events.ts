import { prisma } from "@/lib/prisma";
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
  const page = Math.max(params.page || 1, 1);
  const pageSize = Math.min(Math.max(params.pageSize || 20, 1), 100);

  const where = {
    status: EventStatus.PUBLISHED,
    ...(params.type ? { type: params.type } : {}),
    ...(params.committeeId ? { committeeId: params.committeeId } : {}),
  };

  const [events, total] = await Promise.all([
    prisma.events.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: publicEventSelect,
    }),
    prisma.events.count({ where }),
  ]);

  return {
    items: events,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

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
// --- Dashboard Management Service with Server-Side Type Filtering ---
export async function getAllEventsForDashboard(params: DashboardEventsQuery = {}) {
  const page = Math.max(params.page || 1, 1);
  const pageSize = Math.min(Math.max(params.pageSize || 100, 1), 100);

  // Type Filter Handling (OTHER সিলেক্ট করলে ডাটাবেজ থেকে OTHER এবং ELECTION উভয়ই আসবে)
  let typeFilter: any = undefined;

  if (params.type && params.type !== "ALL") {
    if (params.type === "OTHER" || params.type === "OTHERS") {
      typeFilter = { in: [EventType.OTHER, EventType.ELECTION] };
    } else {
      typeFilter = params.type as EventType;
    }
  }

  const where = {
    ...(params.status ? { status: params.status } : {}),
    ...(typeFilter ? { type: typeFilter } : {}),
    ...(params.search
      ? {
          OR: [
            { title: { contains: params.search, mode: "insensitive" as const } },
            { shortDescription: { contains: params.search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [events, total] = await Promise.all([
    prisma.events.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: dashboardEventSelect,
    }),
    prisma.events.count({ where }),
  ]);

  return {
    items: events,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}