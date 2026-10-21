import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // ১. ডাটাবেজ থেকে নোটিশ ইউআরএল বের করা
    const notice = await prisma.notice.findUnique({
      where: { noticeId: id },
      select: { noticeUrl: true },
    });

    if (!notice || !notice.noticeUrl) {
      return new NextResponse("Notice PDF Not Found", { status: 404 });
    }

    // ২. Cloudinary থেকে PDF স্ট্রিম করা
    const response = await fetch(notice.noticeUrl);

    if (!response.ok) {
      return new NextResponse("Failed to fetch PDF from Cloudinary", {
        status: response.status,
      });
    }

    const pdfBuffer = await response.arrayBuffer();

    // ৩. PDF স্ট্রিম রেসপন্স পাঠানো
    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": "inline; filename=notice.pdf",
      },
    });
  } catch (error) {
    console.error("PDF Proxy Stream Error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}