import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyRole } from "@/lib/auth";
import { sendAccountDeletedNotification } from "@/lib/mailer/users";

export async function DELETE(req: Request) {
  // 1. Authorization Check (Only ADMIN allowed)
  const auth = await verifyRole(["ADMIN"]);
  if (!auth.isAuthorized) {
    return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  }

  const adminId = auth.user?.userId as string | undefined;

  try {
    // 2. Extract userId from query params or request body
    const { searchParams } = new URL(req.url);
    let userIdToDelete = searchParams.get("userId");

    if (!userIdToDelete) {
      try {
        const body = await req.json();
        userIdToDelete = body?.userId;
      } catch {
        // No JSON body provided
      }
    }

    // Input Validation
    if (!userIdToDelete) {
      return NextResponse.json(
        { success: false, message: "User ID is required." },
        { status: 400 }
      );
    }

    // Prevent Admin from deleting their own account
    if (userIdToDelete === adminId) {
      return NextResponse.json(
        { success: false, message: "You cannot delete your own admin account." },
        { status: 400 }
      );
    }

    // 3. Verify target user exists
    const targetUser = await prisma.user.findUnique({
      where: { userId: userIdToDelete },
      select: { userId: true, name: true, email: true },
    });

    if (!targetUser) {
      return NextResponse.json({ success: false, message: "User not found." }, { status: 404 });
    }

    // 4. Transaction Scope: Cascade Delete UserPosts, RefreshTokens then Delete User
    await prisma.$transaction(async (tx) => {
      // Step A: Delete all posts associated with this user in UserPost table
      await tx.userPost.deleteMany({
        where: { userId: userIdToDelete },
      });

      // Step B: Invalidate any active refresh tokens
      await tx.refreshToken.deleteMany({
        where: { userId: userIdToDelete },
      });

      // Step C: Delete the user record
      await tx.user.delete({
        where: { userId: userIdToDelete },
      });
    });

    // 5. Send account deletion notification email
    if (targetUser.email) {
      try {
        await sendAccountDeletedNotification({
          email: targetUser.email,
          name: targetUser.name,
        });
      } catch (mailErr) {
        console.error("Failed to send account deletion email:", mailErr);
      }
    }

    return NextResponse.json({
      success: true,
      message: `User ${targetUser.name} and their assigned posts have been permanently deleted.`,
    });
  } catch (error) {
    console.error("Failed to delete user:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete user. Please try again." },
      { status: 500 }
    );
  }
}