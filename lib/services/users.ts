import { prisma } from "../prisma";


export const userProfileSelect = {
  userId: true,
  name: true,
  email: true,
  role: true,
  image: true,
  signature: true,
  status: true,
  user_posts: {
    select: {
      post: {
        select: {
          postTitle: true,
          committee: {
            select: {
              type: true,
              year: true,
              status: true,
            },
          },
        },
      },
    },
  },
};

export async function getUserProfile(userId: string) {
  if (!userId) return null;

  try {
    const userProfile = await prisma.user.findUnique({
      where: { userId },
      select: userProfileSelect,
    });
    return userProfile;
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return null;
  }
}

export async function getDashboardUsers() {
  try {
    const users = await prisma.user.findMany({
      select: {
        userId: true,
        name: true,
        email: true,
        image: true,
        role: true,
        session: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        user_posts: {
          select: {
            postId: true,
            committeeId: true,
            post: {
              select: {
                postTitle: true,
                status: true,
              },
            },
            committee: {
              select: {
                type: true,
                year: true,
                status: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return users.map((u) => ({
      ...u,
      createdAt: u.createdAt.toISOString(),
      updatedAt: u.updatedAt.toISOString(),
      user_posts: u.user_posts
        .filter((up) => up.post && up.post.status === "ACTIVE")
        .map((up) => ({
          postId: up.postId,
          committeeId: up.committeeId,
          post: {
            postTitle: up.post?.postTitle || "",
          },
          committee: up.committee
            ? {
                type: up.committee.type,
                year: up.committee.year,
              }
            : undefined,
        })),
    }));
  } catch (error) {
    console.error("Failed to fetch dashboard users:", error);
    return [];
  }
}