// lib/services/committees.ts
import { prisma } from "@/lib/prisma";
import { unstable_cache } from "next/cache";

export const publicCommitteeSelect = {
  committeeId: true,
  type: true,
  year: true,
  status: true,
  posts: {
    orderBy: { priority: "asc" as const },
    select: {
      postId: true,
      postTitle: true,
      priority: true,
      user_posts: {
        orderBy: { createdAt: "asc" as const },
        select: {
          status: true,
          user: {
            select: {
              userId: true,
              name: true,
              image: true,
              session: true,
            },
          },
        },
      },
    },
  },
};

export interface GetPublicCommitteesOptions {
  type?: "EXECUTIVE" | "ELECTION";
  page?: number;
  limit?: number;
}

export async function getCommitteeYears(type?: "EXECUTIVE" | "ELECTION") {
  try {
    const committees = await prisma.committee.findMany({
      where: type ? { type } : undefined,
      orderBy: { year: "desc" },
      select: { year: true },
    });

    return Array.from(new Set(committees.map((c) => String(c.year)))).sort(
      (a, b) => Number(b) - Number(a)
    );
  } catch (error) {
    console.error("Error fetching committee years:", error);
    return [];
  }
}

export async function getPublicCommittees(
  typeOrOptions?: "EXECUTIVE" | "ELECTION" | GetPublicCommitteesOptions,
  pageArg?: number,
  limitArg?: number
) {
  let type: "EXECUTIVE" | "ELECTION" | undefined;
  let page: number | undefined;
  let limit: number | undefined;

  if (typeof typeOrOptions === "object" && typeOrOptions !== null) {
    type = typeOrOptions.type;
    page = typeOrOptions.page;
    limit = typeOrOptions.limit;
  } else {
    type = typeOrOptions;
    page = pageArg;
    limit = limitArg;
  }

  const take = limit && limit > 0 ? limit : undefined;
  const skip = page && page > 1 && take ? (page - 1) * take : undefined;

  try {
    const committees = await prisma.committee.findMany({
      where: type ? { type } : undefined,
      orderBy: { year: "desc" },
      take,
      skip,
      select: publicCommitteeSelect,
    });

    return committees;
  } catch (error) {
    console.error("Error fetching public committees:", error);
    return [];
  }
}

// ─── Edge Data Caching (1 Hour Cache on Vercel Data Cache) ───
export const getCachedCommitteeYears = unstable_cache(
  async (type?: "EXECUTIVE" | "ELECTION") => getCommitteeYears(type),
  ["committee-years-cache"],
  {
    revalidate: 3600,
    tags: ["committees"],
  }
);

export const getCachedPublicCommittees = unstable_cache(
  async (type?: "EXECUTIVE" | "ELECTION", page: number = 1, limit: number = 10) =>
    getPublicCommittees({ type, page, limit }),
  ["public-committees-cache"],
  {
    revalidate: 3600,
    tags: ["committees"],
  }
);

export const activeCommitteeSelect = {
  committeeId: true,
  type: true,
  year: true,
  status: true,
  posts: {
    orderBy: { createdAt: "asc" as const },
    select: {
      postId: true,
      postTitle: true,
      priority: true,
      user_posts: {
        select: {
          user: {
            select: {
              userId: true,
              name: true,
              signature:true
            },
          },
        },
      },
    },
  },
};
export async function getActiveCommittee() {
  try {
    const committee = await prisma.committee.findFirst({
      where: { status: "ACTIVE" },
    });

    return committee;
  } catch (error) {
    console.error("Error fetching active committee:", error);
    return null;
  }
}