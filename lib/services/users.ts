import { prisma } from "../prisma";
import { Role, Status } from "@/generated/prisma/client";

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

export interface GetDashboardUsersParams {
  search?: string;
  roles?: string[];
  statuses?: string[];
  sortBy?: "name" | "email" | "createdAt";
  sortOrder?: "asc" | "desc";
  page?: number;
  pageSize?: number;
}

export interface DashboardUserItem {
  userId: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
  session: string | null;
  status: Status;
  createdAt: string;
  updatedAt: string;
  user_posts: Array<{
    postId: string;
    committeeId: string;
    post: {
      postTitle: string;
    };
    committee?: {
      type: string;
      year: string | number;
    };
  }>;
}

export interface DashboardUsersResult {
  users: DashboardUserItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function getDashboardUsers(
  params?: GetDashboardUsersParams
): Promise<DashboardUsersResult> {
  const page = Math.max(1, Number(params?.page) || 1);
  const pageSize = [25, 50, 100].includes(Number(params?.pageSize))
    ? Number(params?.pageSize)
    : Number(params?.pageSize) > 0
    ? Number(params?.pageSize)
    : 25;
  const skip = (page - 1) * pageSize;

  const where: any = {};

  if (params?.search && params.search.trim()) {
    const q = params.search.trim();
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { userId: { contains: q, mode: "insensitive" } },
      {
        user_posts: {
          some: {
            post: {
              postTitle: { contains: q, mode: "insensitive" },
            },
          },
        },
      },
    ];
  }

  if (params?.roles && params.roles.length > 0) {
    const validRoles = params.roles.filter((r): r is Role =>
      ["ADMIN", "MODERATOR", "MEMBER"].includes(r)
    );
    if (validRoles.length > 0) {
      where.role = { in: validRoles };
    }
  }

  if (params?.statuses && params.statuses.length > 0) {
    const validStatuses = params.statuses.filter((s): s is Status =>
      ["ACTIVE", "DEACTIVATED", "CLOSED"].includes(s)
    );
    if (validStatuses.length > 0) {
      where.status = { in: validStatuses };
    }
  }

  let orderBy: any = { createdAt: "desc" };
  if (params?.sortBy === "name") {
    orderBy = { name: params.sortOrder === "desc" ? "desc" : "asc" };
  } else if (params?.sortBy === "email") {
    orderBy = { email: params.sortOrder === "desc" ? "desc" : "asc" };
  } else if (params?.sortBy === "createdAt") {
    orderBy = { createdAt: params.sortOrder === "asc" ? "asc" : "desc" };
  }

  try {
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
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
        orderBy,
        skip,
        take: pageSize,
      }),
      prisma.user.count({ where }),
    ]);

    const formattedUsers: DashboardUserItem[] = users.map((u) => ({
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

    return {
      users: formattedUsers,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  } catch (error) {
    console.error("Failed to fetch dashboard users:", error);
    return {
      users: [],
      total: 0,
      page,
      pageSize,
      totalPages: 1,
    };
  }
}
