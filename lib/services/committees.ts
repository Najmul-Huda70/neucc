// lib/services/committees.ts
import { prisma } from "@/lib/prisma";

export const publicCommitteeSelect = {
  committeeId: true,
  type: true,
  year: true,
  status: true,
  posts: {
    orderBy: { createdAt: "asc" as const },
    select: {
      postId: true,
      postTitle: true,
      status: true,
      user_posts: {
        orderBy: { priority: "asc" as const },
        select: {
          priority: true,
          user: {
            select: {
              userId: true,
              name: true,
              email: true,
              image: true,
              session: true,
              signature: true,
            },
          },
        },
      },
    },
  },
};

export async function getPublicCommittees() {
  try {
    const committees = await prisma.committee.findMany({
      orderBy: { createdAt: "desc" },
      select: publicCommitteeSelect,
    });

    return committees;
  } catch (error) {
    console.error("Error fetching public committees:", error);
    return [];
  }
}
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
      status: true,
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