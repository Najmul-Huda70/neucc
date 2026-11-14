import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { verifyRole } from "@/lib/auth"; 
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verifyRole(["ADMIN", "MODERATOR"]);

    if (!auth.isAuthorized) {
      return NextResponse.json(
        { success: false, error: auth.message },
        { status: auth.status }
      );
    }

    const { id: noticeId } = await params;

    // ১. নোটিশটি ডাটাবেজে আছে কি না তা যাচাই
    const existingNotice = await prisma.notice.findUnique({
      where: { noticeId },
    });

    if (!existingNotice) {
      return NextResponse.json(
        { success: false, error: "Notice not found" },
        { status: 404 }
      );
    }

    // ২. ডাটাবেজ থেকে নোটিশ ডিলিট করা
    await prisma.notice.delete({
      where: { noticeId },
    });

    try {
      revalidateTag("notices", "max");
    } catch (e) {
      console.warn("revalidateTag error:", e);
    }

    return NextResponse.json({
      success: true,
      message: "Notice deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting notice:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete notice" },
      { status: 500 }
    );
  }
}