import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redis } from "@/lib/ratelimit";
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

    // ──────────────── 1. Sign Out Other Devices ────────────────
    if (revokeAllOthers) {
      if (!currentHash) {
        return NextResponse.json(
          { success: false, message: "Current session could not be verified" },
          { status: 400 }
        );
      }

      // অন্য সেশনগুলোর আইডি বের করা
      const otherSessions = await prisma.refreshToken.findMany({
        where: {
          userId: user.userId,
          tokenHash: { not: currentHash },
        },
        select: { id: true },
      });

      // ডাটাবেজ থেকে বাকি সব রিফ্রেশ টোকেন ডিলিট করা
      await prisma.refreshToken.deleteMany({
        where: {
          userId: user.userId,
          tokenHash: { not: currentHash },
        },
      });

      // যদি বর্তমান সেশনটি ইউজারের মেইন `session` ফিল্ডে থাকে, সেটি আপডেট করা
      await prisma.user.update({
        where: { userId: user.userId },
        data: { session: null },
      });

      // Redis-এ ইনস্ট্যান্ট ব্ল্যাকলিস্ট করা
      if (otherSessions.length > 0) {
        await Promise.all(
          otherSessions.map((s) =>
            redis.set(`blacklist:sid:${s.id}`, "1", { ex: 15 * 60 })
          )
        );
      }

      return NextResponse.json({
        success: true,
        message: "All other sessions have been instantly revoked",
      });
    }

    // ──────────────── 2. Revoke Specific Session ID ────────────────
    if (!sessionId) {
      return NextResponse.json(
        { success: false, message: "Session ID is required" },
        { status: 400 }
      );
    }

    // নির্দিষ্ট সেশনটি ডাটাবেজ থেকে ডিলিট করা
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

    // যদি ডিলিট করা সেশনটি ইউজারের কারেন্ট `session` ফিল্ড হয়, সেটি ক্লিয়ার করা
    await prisma.user.updateMany({
      where: { userId: user.userId, session: sessionId },
      data: { session: null },
    });

    // Redis-এ ইনস্ট্যান্ট ব্ল্যাকলিস্ট করা
    await redis.set(`blacklist:sid:${sessionId}`, "1", { ex: 15 * 60 });

    return NextResponse.json({
      success: true,
      message: "Session revoked instantly",
    });
  } catch (error) {
    console.error("Revoke session error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}