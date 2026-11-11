import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyRole } from "@/lib/auth";
import { Role } from "@/lib/types";

// Only ADMIN can delete committee member / user-post
const ALLOWED_ROLES: Role[] = [Role.ADMIN];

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

    // Only delete UserPost (remove the member). The Post itself is NEVER deleted!
    await prisma.userPost.delete({
      where: {
        postId_userId: {
          postId,
          userId,
        },
      },
    });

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
