import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { verifyRole } from "@/lib/auth";
import { Role, Status } from "@/lib/types";

// Only ADMIN can manage committee members
const ALLOWED_ROLES: Role[] = [Role.ADMIN];

// ─────────────────────────────────────────────
// GET: Fetch active members available for committee assignment
// ─────────────────────────────────────────────
export async function GET(req: Request) {
  try {
    const auth = await verifyRole(ALLOWED_ROLES);
    if (!auth.isAuthorized) {
      return NextResponse.json(
        { success: false, error: auth.message },
        { status: auth.status }
      );
    }

    const { searchParams } = new URL(req.url);
    const committeeId = searchParams.get("committeeId");

    // Fetch active users
    const users = await prisma.user.findMany({
      where: {
        status: Status.ACTIVE,
      },
      select: {
        userId: true,
        name: true,
        email: true,
        role: true,
        session: true,
        image: true,
        user_posts: committeeId
          ? {
              where: { committeeId },
              select: {
                postId: true,
                post: {
                  select: {
                    postTitle: true,
                  },
                },
              },
            }
          : false,
      },
      orderBy: {
        name: "asc",
      },
    });

    const activeMembers = users.map((u) => {
      const assignedPost = (u as any).user_posts?.[0];
      return {
        userId: u.userId,
        name: u.name,
        email: u.email,
        role: u.role,
        session: u.session,
        image: u.image,
        assignedPostId: assignedPost?.postId || null,
        assignedPostTitle: assignedPost?.post?.postTitle || null,
        isAssignedInThisCommittee: Boolean(assignedPost),
      };
    });

    return NextResponse.json({
      success: true,
      data: activeMembers,
    });
  } catch (error: any) {
    console.error("GET Active Members Error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to fetch members" },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────────
// POST: Assign or Replace a member in a committee post
// ─────────────────────────────────────────────
export async function POST(req: Request) {
  try {
    const auth = await verifyRole(ALLOWED_ROLES);
    if (!auth.isAuthorized) {
      return NextResponse.json(
        { success: false, error: auth.message },
        { status: auth.status }
      );
    }

    const body = await req.json();
    const { committeeId, postId, userId, oldUserId, role } = body;

    if (!committeeId || !postId || !userId) {
      return NextResponse.json(
        { success: false, error: "committeeId, postId, and userId are required" },
        { status: 400 }
      );
    }

    const validRole =
      role && Object.values(Role).includes(role as Role) ? (role as Role) : null;

    // Verify target post exists and belongs to this committee
    const post = await prisma.post.findUnique({
      where: { postId },
      include: {
        user_posts: true,
      },
    });

    if (!post || post.committeeId !== committeeId) {
      return NextResponse.json(
        { success: false, error: "Post not found in this committee" },
        { status: 404 }
      );
    }

    // Verify selected user is active
    const targetUser = await prisma.user.findUnique({
      where: { userId },
      select: { userId: true, status: true, name: true },
    });

    if (!targetUser || targetUser.status !== Status.ACTIVE) {
      return NextResponse.json(
        { success: false, error: "Selected user is not active or does not exist" },
        { status: 400 }
      );
    }

    // If replacing an existing user
    if (oldUserId) {
      if (userId === oldUserId) {
        return NextResponse.json(
          { success: false, error: "New member must be different from current member" },
          { status: 400 }
        );
      }

      // Check if new user already holds a post in this committee
      const existingUserPost = await prisma.userPost.findUnique({
        where: {
          userId_committeeId: {
            userId,
            committeeId,
          },
        },
        include: {
          post: { select: { postTitle: true } },
        },
      });

      if (existingUserPost) {
        return NextResponse.json(
          {
            success: false,
            error: `${targetUser.name} already holds the post "${existingUserPost.post.postTitle}" in this committee. A member cannot hold multiple posts in the same committee.`,
          },
          { status: 400 }
        );
      }

      // Execute replacement transaction
      await prisma.$transaction(async (tx) => {
        // 1. Remove old member from post
        await tx.userPost.deleteMany({
          where: {
            postId,
            userId: oldUserId,
          },
        });

        // 2. Check if old member still holds any other active committee posts
        const oldMemberRemainingPosts = await tx.userPost.count({
          where: {
            userId: oldUserId,
            status: Status.ACTIVE,
          },
        });

        // If no remaining active posts, revert old member's role to MEMBER
        if (oldMemberRemainingPosts === 0) {
          await tx.user.update({
            where: { userId: oldUserId },
            data: { role: Role.MEMBER },
          });
        }

        // 3. Assign new member to post
        await tx.userPost.create({
          data: {
            postId,
            userId,
            committeeId,
            status: Status.ACTIVE,
          },
        });

        // 4. Update new member's role if specified
        if (validRole) {
          await tx.user.update({
            where: { userId },
            data: { role: validRole },
          });
        }
      });

      return NextResponse.json({
        success: true,
        message: "Committee member replaced successfully",
      });
    }

    // If assigning to a vacant post (no oldUserId)
    const existingUserPost = await prisma.userPost.findUnique({
      where: {
        userId_committeeId: {
          userId,
          committeeId,
        },
      },
      include: {
        post: { select: { postTitle: true } },
      },
    });

    if (existingUserPost) {
      return NextResponse.json(
        {
          success: false,
          error: `${targetUser.name} already holds the post "${existingUserPost.post.postTitle}" in this committee.`,
        },
        { status: 400 }
      );
    }

    // Check if post already has an assigned member
    if (post.user_posts.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: "This post already has an assigned member. Please use replace instead.",
        },
        { status: 400 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.userPost.create({
        data: {
          postId,
          userId,
          committeeId,
          status: Status.ACTIVE,
        },
      });

      if (validRole) {
        await tx.user.update({
          where: { userId },
          data: { role: validRole },
        });
      }
    });

    try {
      revalidateTag("committees", "max");
    } catch (e) {
      console.warn("revalidateTag error:", e);
    }

    return NextResponse.json({
      success: true,
      message: "Member assigned to committee post successfully",
    });
  } catch (error: any) {
    console.error("POST Assign/Replace Member Error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to update committee member" },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────────
// DELETE: Remove member from committee post (leave post unassigned)
// ─────────────────────────────────────────────
export async function DELETE(req: Request) {
  try {
    const auth = await verifyRole(ALLOWED_ROLES);
    if (!auth.isAuthorized) {
      return NextResponse.json(
        { success: false, error: auth.message },
        { status: auth.status }
      );
    }

    const { searchParams } = new URL(req.url);
    const committeeId = searchParams.get("committeeId");
    const postId = searchParams.get("postId");
    const userId = searchParams.get("userId");

    if (!committeeId || !postId || !userId) {
      return NextResponse.json(
        { success: false, error: "committeeId, postId, and userId are required" },
        { status: 400 }
      );
    }

    // Find the userPost first
    const userPost = await prisma.userPost.findUnique({
      where: {
        postId_userId: {
          postId,
          userId,
        },
      },
    });

    if (!userPost) {
      return NextResponse.json(
        { success: false, error: "Member assignment not found" },
        { status: 404 }
      );
    }

    // Execute removal and role revert in a safe transaction
    await prisma.$transaction(async (tx) => {
      // 1. Delete userPost (remove the member from post)
      await tx.userPost.delete({
        where: {
          postId_userId: {
            postId,
            userId,
          },
        },
      });

      // 2. Check if the user still holds any other active committee posts
      const remainingPostsCount = await tx.userPost.count({
        where: {
          userId,
          status: Status.ACTIVE,
        },
      });

      // 3. If no active committee posts remain, change their role to MEMBER
      if (remainingPostsCount === 0) {
        await tx.user.update({
          where: { userId },
          data: { role: Role.MEMBER },
        });
      }
    });

    try {
      revalidateTag("committees", "max");
    } catch (e) {
      console.warn("revalidateTag error:", e);
    }

    return NextResponse.json({
      success: true,
      message: "Member removed from committee post successfully",
    });
  } catch (error: any) {
    console.error("DELETE Member Error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Failed to delete member" },
      { status: 500 }
    );
  }
}
