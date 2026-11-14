import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { isPublic } = body;

    if (typeof isPublic !== "boolean") {
      return NextResponse.json(
        { success: false, error: "Invalid isPublic status value." },
        { status: 400 }
      );
    }

    // ডাটাবেজে পাবলিক/প্রাইভেট স্টেট আপডেট করা
    const updatedNotice = await prisma.notice.update({
      where: { noticeId: id },
      data: { isPublic },
    });

    try {
      revalidateTag("notices", "max");
    } catch (e) {
      console.warn("revalidateTag error:", e);
    }

    return NextResponse.json({
      success: true,
      message: `Notice status updated successfully!`,
      data: updatedNotice,
    });
  } catch (error) {
    console.error("Toggle Public Status Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update notice status." },
      { status: 500 }
    );
  }
}