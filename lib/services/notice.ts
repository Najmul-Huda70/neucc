import { cache } from "react";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { verifyRole } from "@/lib/auth";

// কমন ইনক্লুড অবজেক্ট
const noticeInclude = {
  committee: {
    select: {
      committeeId: true,
      year: true,
    },
  },
  sarok: {
    select: {
      shortName: true,
      name: true,
    },
  },
};

/**
 * 🛠 কমন ডাটা ফেচিং ফাংশন (Prisma Query Helper)
 */
async function fetchNotices(whereCondition: any) {
  try {
    const notices = await prisma.notice.findMany({
      where: whereCondition,
      include: noticeInclude, // include করলে updatedAt, subject, noticeId সহ সব মূল ফিল্ড স্বয়ংক্রিয়ভাবে চলে আসে
      orderBy: {
        createdAt: "desc",
      },
    });

    return { success: true, data: notices };
  } catch (error: any) {
    console.error("Error fetching notices:", error);
    return { success: false, error: "Failed to fetch notices." };
  }
}

/**
 * ১. Admin View
 */
export async function getNoticesForAdmin() {
  const auth = await verifyRole(["ADMIN"]);

  if (!auth.isAuthorized || !auth.user) {
    return {
      success: false,
      error: auth.message,
      status: auth.status,
    };
  }

  const loggedInUserId = auth.user.userId || auth.user.id;

  return fetchNotices({
    OR: [
      { isSignatoryApproved: true },
      { signatoryId: String(loggedInUserId) },
    ],
  });
}

/**
 * ২. Signatory View
 */
export async function getNoticesForSignatory() {
  const auth = await verifyRole(["ADMIN", "MODERATOR", "MEMBER"]);

  if (!auth.isAuthorized || !auth.user) {
    return {
      success: false,
      error: auth.message,
      status: auth.status,
    };
  }

  const loggedInUserId = auth.user.userId || auth.user.id;

  return fetchNotices({
    signatoryId: String(loggedInUserId),
  });
}

/**
 * ৩. Public View
 */
export async function getPublicNotices() {
  return fetchNotices({
    isSignatoryApproved: true,
    isPublic: true,
  });
}

/**
 * Cached public notices (5 minutes revalidation).
 */
export const getCachedPublicNotices = unstable_cache(
  async () => getPublicNotices(),
  ["public-notices-cache"],
  {
    revalidate: 300, // 5 minutes
    tags: ["notices", "public-notices"],
  }
);
/**
 * 🛠 Single Notice Data Fetcher
 * Notice ID diye single notice details retrieve korar function
 */
export async function getNoticeById(noticeId: string) {
  try {
    const notice = await prisma.notice.findUnique({
      where: {
        noticeId: noticeId,
      },
      select: {
        noticeId: true,
        subject: true,
        noticeUrl: true,
        updatedAt: true,
        createdAt: true,
      },
    });

    if (!notice) {
      return { success: false, error: "Notice not found." };
    }

    return { success: true, data: notice };
  } catch (error: any) {
    console.error("Error fetching notice by ID:", error);
    return { success: false, error: "Failed to fetch notice details." };
  }
}

/**
 * Deduplicated and cached single notice details (1 hour revalidation).
 */
export const getCachedNoticeById = cache(async (noticeId: string) => {
  return unstable_cache(
    async () => getNoticeById(noticeId),
    [`notice-by-id-${noticeId}`],
    {
      revalidate: 3600, // 1 hour
      tags: ["notices", `notice-${noticeId}`],
    }
  )();
});
