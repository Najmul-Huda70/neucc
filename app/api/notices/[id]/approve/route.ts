import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // ডাটাবেজে সিগনেচার অ্যাপ্রুভ স্টেট আপডেট করা
    const updatedNotice = await prisma.notice.update({
      where: { noticeId: id },
      data: { isSignatoryApproved: true },
    });

    try {
      revalidateTag("notices", "max");
    } catch (e) {
      console.warn("revalidateTag error:", e);
    }

    return NextResponse.json({
      success: true,
      message: "Notice signature approved successfully!",
      data: updatedNotice,
    });
  } catch (error) {
    console.error("Approve Notice Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to approve notice signature." },
      { status: 500 }
    );
  }
}