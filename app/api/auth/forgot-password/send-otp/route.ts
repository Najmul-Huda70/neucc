import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendPasswordResetOtpEmail } from "@/lib/mailer";
import { forgotPasswordSendOtpSchema } from "@/lib/validationSchema";

// Helper function to safely mask email
function maskEmail(email: string): string {
  const [localPart, domain] = email.split("@");
  if (!domain) return email;

  if (localPart.length <= 2) {
    return `${localPart[0]}***@${domain}`;
  }
  return `${localPart.substring(0, 2)}${"*".repeat(localPart.length - 2)}@${domain}`;
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);

    // TODO: Add rate limiting for OTP send requests

    // 1. Validate request body with Zod schema
    const validation = forgotPasswordSendOtpSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { message: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { identifier } = validation.data;
    const cleanIdentifier = identifier.trim();

    // User ID বা Email দিয়ে ইউজার খোঁজা
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { userId: cleanIdentifier.toUpperCase() },
          { email: cleanIdentifier.toLowerCase() },
        ],
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "If this account exists, an OTP has been sent to the registered email." },
        { status: 200 }
      );
    }

    if (user.status !== "ACTIVE") {
      return NextResponse.json(
        { message: "If this account exists, an OTP has been sent to the registered email." },
        { status: 200 }
      );
    }

    // 6 Digit Crypto/Random OTP জেনারেট করা
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiresAt = new Date(Date.now() + 2 * 60 * 1000); // 2 Minutes validity

    // ডাটাবেজে OTP আপডেট করা
    await prisma.user.update({
      where: { userId: user.userId },
      data: {
        resetOtp: otp,
        resetOtpExpiresAt: otpExpiresAt,
        resetOtpAttempts: 0,
      },
    });

    // ইমেইল পাঠানো
    await sendPasswordResetOtpEmail({
      email: user.email,
      name: user.name,
      otp,
    });

    return NextResponse.json(
      {
        message: "OTP sent successfully to your registered email",
        emailMasked: maskEmail(user.email),
        userId: user.userId,
        resetOtpExpiresAt: otpExpiresAt.toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Send Password Reset OTP Error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}