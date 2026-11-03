import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  REFRESH_TOKEN_COOKIE,
  hashToken,
} from "@/lib/auth/refresh-token";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const cookieStore = await cookies();
    const currentRawToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;
    const currentHash = currentRawToken ? hashToken(currentRawToken) : null;

    const activeSessions = await prisma.refreshToken.findMany({
      where: {
        userId: user.userId,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    const sessions = activeSessions.map((session) => ({
      id: session.id,
      ip: session.ip || "Unknown IP",
      userAgent: session.userAgent || "Unknown Device",
      createdAt: session.createdAt,
      expiresAt: session.expiresAt,
      isCurrent: session.tokenHash === currentHash,
    }));

    return NextResponse.json({ success: true, sessions }, { status: 200 });
  } catch (error) {
    console.error("Fetch sessions error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { sessionId, revokeAllOthers } = body;

    const cookieStore = await cookies();
    const currentRawToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;
    const currentHash = currentRawToken ? hashToken(currentRawToken) : null;

    if (revokeAllOthers) {
      if (!currentHash) {
        return NextResponse.json(
          { success: false, message: "Current session could not be verified" },
          { status: 400 }
        );
      }

      await prisma.refreshToken.deleteMany({
        where: {
          userId: user.userId,
          tokenHash: { not: currentHash },
        },
      });

      return NextResponse.json({
        success: true,
        message: "All other sessions have been successfully revoked",
      });
    }

    if (!sessionId) {
      return NextResponse.json(
        { success: false, message: "Session ID is required" },
        { status: 400 }
      );
    }

    // Revoke the specified session
    const deleted = await prisma.refreshToken.deleteMany({
      where: {
        id: sessionId,
        userId: user.userId,
      },
    });

    if (deleted.count === 0) {
      return NextResponse.json(
        { success: false, message: "Session not found or already expired" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Session revoked successfully",
    });
  } catch (error) {
    console.error("Revoke session error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}

