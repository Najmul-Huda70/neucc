import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyRole } from "@/lib/auth";

const MAX_BULK_USERS = 100;

export async function DELETE(req: Request) {
  // 1. Authorization Check (Only ADMIN allowed)
  const auth = await verifyRole(["ADMIN"]);
  if (!auth.isAuthorized) {
    return NextResponse.json(
      { success: false, message: auth.message },
      { status: auth.status }
    );
  }

  const adminId = auth.user?.userId as string | undefined;

  try {
    const body = await req.json();
    const { userIds } = body;

    // 2. Validate input array
    if (!Array.isArray(userIds) || userIds.length === 0) {
      return NextResponse.json(
        { success: false, message: "Please select at least one user to delete." },
        { status: 400 }
      );
    }

    // 3. Enforce maximum 100 users limitation
    if (userIds.length > MAX_BULK_USERS) {
      return NextResponse.json(
        {
          success: false,
          message: `Cannot delete more than ${MAX_BULK_USERS} users at once. You selected ${userIds.length} users.`,
        },
        { status: 400 }
      );
    }

    // 4. Prevent Admin from deleting their own account
    const targetUserIds = userIds.filter(
      (id) => typeof id === "string" && id.trim().length > 0 && id !== adminId
    );

    if (targetUserIds.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "No valid users to delete (you cannot delete your own admin account).",
        },
        { status: 400 }
      );
    }

    // 5. Cascade Delete within atomic transaction
    await prisma.$transaction(async (tx) => {
      // Step A: Delete all posts associated with these users
      await tx.userPost.deleteMany({
        where: { userId: { in: targetUserIds } },
      });

      // Step B: Invalidate any active refresh tokens
      await tx.refreshToken.deleteMany({
        where: { userId: { in: targetUserIds } },
      });

      // Step C: Delete the users
      await tx.user.deleteMany({
        where: { userId: { in: targetUserIds } },
      });
    });

    return NextResponse.json({
      success: true,
      count: targetUserIds.length,
      message: `Successfully deleted ${targetUserIds.length} user(s) and their assigned posts.`,
    });
  } catch (error) {
    console.error("Bulk delete users error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete selected users." },
      { status: 500 }
    );
  }
}
