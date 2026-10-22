import { NextResponse } from "next/server";
import { verifyRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { v2 as cloudinary } from "cloudinary";
import { env } from "@/lib/env";

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
});

export async function POST(req: Request) {
  try {
    // ১. Role Verification (ADMIN এবং MODERATOR অনুমতি পাবে)
    const auth = await verifyRole(["ADMIN", "MODERATOR"]);

    if (!auth.isAuthorized) {
      return NextResponse.json(
        { success: false, error: auth.message },
        { status: auth.status }
      );
    }

    // ২. FormData থেকে ফিল্ডগুলো বের করা
    const formData = await req.formData();
    const file = formData.get("file") as Blob | null;
    const subject = formData.get("subject") as string;
    const shortName = formData.get("shortName") as string;
    const signatoryId = formData.get("signatoryId") as string;
    // ৩. ভ্যালিডেশন চেক (স্কিমা অনুযায়ী প্রয়োজনীয় ফিল্ডসমূহ)
    if (!file || !subject || !shortName || !signatoryId) {
      return NextResponse.json(
        { success: false, error: "Missing required fields (file, subject, shortName, or signatoryId)." },
        { status: 400 }
      );
    }

    // ৪. সক্রিয় কমিটি খুঁজে বের করা
    const activeCommittee = await prisma.committee.findFirst({
      where: { status: "ACTIVE" },
    });

    if (!activeCommittee) {
      return NextResponse.json(
        { success: false, error: "No active committee found." },
        { status: 400 }
      );
    }

    // ৫. Cloudinary-তে PDF ফাইল আপলোড
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    // ১. সাবজেক্ট থেকে একটি ইউআরএল-সেইফ ও ক্লিন নাম তৈরি করা
const cleanSubject = subject
  .toLowerCase()
  .replace(/[^\p{L}\p{N}]/gu, "_") // বর্ণ ও সংখ্যা রেখে বাকি সব স্পেশাল ক্যারেক্টার/স্পেস আন্ডারস্কোর করবে
  .replace(/_+/g, "_") // পরপর একাধিক আন্ডারস্কোর থাকলে তা একটি করে দিবে
  .slice(0, 50); // নামের সাইজ লিমিট রাখার জন্য

// ইউনিক রাখার জন্য সাথে টাইমস্ট্যাম্প যুক্ত করা যেতে পারে
const customPublicId = `notice_${cleanSubject}_${Date.now()}`;
const uploadResult: any = await new Promise((resolve, reject) => {
  cloudinary.uploader.upload_stream(
    {
      resource_type: "raw",
      folder: "neu-cc-notices",
      format: "pdf",
      type: "upload",
      access_mode: "public",
      public_id: customPublicId,
    },
    (error, result) => {
      if (error) reject(error);
      else resolve(result);
    }
  ).end(buffer);
});

    const noticeUrl = uploadResult.secure_url;

    // ৬. প্রিসমা স্কিমা অনুযায়ী ডাটাবেজে সেভ করা
    const newNotice = await prisma.notice.create({
      data: {
        subject,
        shortName,
        committeeId: activeCommittee.committeeId,
        signatoryId,
        noticeUrl,
        isSignatoryApproved: false, // ডিফল্ট ড্রাফট
        isPublic: false,            // ডিফল্ট প্রাইভেট/আনপাবলিশড
      },
    });

    return NextResponse.json({
      success: true,
      message: "Notice saved successfully as draft!",
      data: newNotice,
    });
  } catch (error: any) {
    console.error("Notice POST Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}