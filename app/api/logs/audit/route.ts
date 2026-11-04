import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { AuthAction } from "@/generated/prisma/client";

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "15", 10)));
    const actionFilter = searchParams.get("action") as AuthAction | null;
    const scope = searchParams.get("scope"); // "all" (admin only) or "me"

    const isAdmin = user.role === "ADMIN";
    const viewAll = isAdmin && scope === "all";

    const whereClause: {
      userId?: string;
      action?: AuthAction;
    } = {};

    if (!viewAll) {
      whereClause.userId = user.userId;
    }

    if (actionFilter && ["LOGIN", "LOGOUT", "PASSWORD_RESET"].includes(actionFilter)) {
      whereClause.action = actionFilter;
    }

    const skip = (page - 1) * limit;

    const [total, logs] = await Promise.all([
      prisma.authLog.count({ where: whereClause }),
      prisma.authLog.findMany({
        where: whereClause,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: viewAll
          ? {
              user: {
                select: {
                  userId: true,
                  name: true,
                  email: true,
                  role: true,
                },
              },
            }
          : undefined,
      }),
    ]);

    return NextResponse.json({
      success: true,
      logs,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Fetch audit logs error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}

