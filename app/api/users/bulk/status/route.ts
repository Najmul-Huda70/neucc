import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyRole } from "@/lib/auth";
import { Status } from "@/lib/types";

const MAX_BULK_USERS = 100;
const VALID_STATUSES: Status[] = ["ACTIVE", "DEACTIVATED", "CLOSED"];

export async function PATCH(req: Request) {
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
    const { userIds, status } = body;

    // 2. Validate input array
    if (!Array.isArray(userIds) || userIds.length === 0) {
      return NextResponse.json(
        { success: false, message: "Please select at least one user." },
        { status: 400 }
      );
    }

    // 3. Enforce maximum 100 users limitation
    if (userIds.length > MAX_BULK_USERS) {
      return NextResponse.json(
        {
          success: false,
          message: `Cannot update more than ${MAX_BULK_USERS} users at once. You selected ${userIds.length} users.`,
        },
        { status: 400 }
      );
    }

    // 4. Validate status
    if (!status || !VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        {
          success: false,
          message: `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}`,
        },
        { status: 400 }
      );
    }

    // 5. Exclude current admin from deactivating or closing their own account
    const targetUserIds = userIds.filter((id) => {
      if (id === adminId && (status === "DEACTIVATED" || status === "CLOSED")) {
        return false;
      }
      return typeof id === "string" && id.trim().length > 0;
    });

    if (targetUserIds.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "No valid users to update (you cannot deactivate/close your own admin account).",
        },
        { status: 400 }
      );
    }

    // 6. Execute atomic update
    await prisma.$transaction(async (tx) => {
      // Revoke refresh tokens if deactivated or closed
      if (status === "DEACTIVATED" || status === "CLOSED") {
        await tx.refreshToken.deleteMany({
          where: { userId: { in: targetUserIds } },
        });
      }

      // Bulk update users status
      await tx.user.updateMany({
        where: { userId: { in: targetUserIds } },
        data: { status },
      });
    });

    return NextResponse.json({
      success: true,
      count: targetUserIds.length,
      message: `Successfully updated ${targetUserIds.length} user(s) to ${status}.`,
    });
  } catch (error) {
    console.error("Bulk status update error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update users status." },
      { status: 500 }
    );
  }
}
