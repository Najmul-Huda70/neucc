import NoticeForm from "./NoticeForm";
import { getSarokCategories } from "@/lib/services/sarok";
import { prisma } from "@/lib/prisma";

// 1. Active Committee Fetcher Service (With Included Relations)
export async function getActiveCommittee() {
  try {
    const committee = await prisma.committee.findFirst({
      where: { status: "ACTIVE" },
      include: {
        posts: {
          include: {
            user_posts: {
              include: {
                user: {
                  select: {
                    userId: true,
                    name: true,
                    signature: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    return committee;
  } catch (error) {
    console.error("Error fetching active committee:", error);
    return null;
  }
}

// 2. Notice Form Fetcher Server Component
export default async function NoticeFormFetcher() {
  const [sarokResponse, activeCommittee] = await Promise.all([
    getSarokCategories(),
    getActiveCommittee(),
  ]);

  const categories = Array.isArray(sarokResponse)
    ? sarokResponse
    : (sarokResponse as any)?.data || [];

  const committeeMembers =
    activeCommittee && "posts" in activeCommittee
      ? activeCommittee.posts
          ?.flatMap((post) =>
            post.user_posts
              .filter((up) => up.status === "ACTIVE")
              .map((up) => ({
                userId: up.user.userId,
                name: up.user.name,
                postTitle: post.postTitle,
                signature: up.user.signature || null,
              }))
          ) || []
      : [];

  // Safe Year Extraction
  const rawYear =
    activeCommittee && "year" in activeCommittee
      ? activeCommittee.year
      : null;

  const committeeYear = rawYear ? Number(rawYear) : new Date().getFullYear();

  return (
    <NoticeForm
      categories={categories}
      committeeMembers={committeeMembers}
      committeeYear={committeeYear}
    />
  );
}