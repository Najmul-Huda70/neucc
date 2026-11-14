import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Database Query with Schema Relations
    const committees = await prisma.committee.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        committeeId: true,
        type: true,
        year: true,
        status: true,
        posts: {
          orderBy: { priority: "asc" },
          select: {
            postTitle: true,
            priority: true,
            user_posts: {
              select: {
                user: {
                  select: {
                    name: true,
                    email: true,
                    image: true,
                    signature: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: committees,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get Committees API Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch committees" },
      { status: 500 }
    );
  }
}