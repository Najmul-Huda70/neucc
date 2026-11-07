import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendPasswordResetOtpEmail } from "@/lib/mailer";
import { forgotPasswordSendOtpSchema } from "@/lib/validationSchema";

// * Mask email address for user privacy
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

    // * Validate OTP request payload
    const validation = forgotPasswordSendOtpSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { message: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { identifier } = validation.data;
    const cleanIdentifier = identifier.trim();

    // ? Find active user by identifier
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { userId: cleanIdentifier.toUpperCase() },
          { email: cleanIdentifier.toLowerCase() },
        ],
      },
    });

    // ! Return error if user does not exist
    if (!user) {
      return NextResponse.json(
        { message: "User ID or Email not found" },
        { status: 404 }
      );
    }

    // ! Block inactive accounts from password reset
    if (user.status !== "ACTIVE") {
      return NextResponse.json(
        { message: `Your account is ${user.status.toLowerCase()}. You cannot reset password.` },
        { status: 403 }
      );
    }

    // * Generate six digit numeric OTP code
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiresAt = new Date(Date.now() + 2 * 60 * 1000);

    // * Store generated OTP in database
    await prisma.user.update({
      where: { userId: user.userId },
      data: {
        resetOtp: otp,
        resetOtpExpiresAt: otpExpiresAt,
        resetOtpAttempts: 0,
      },
    });

    // * Send password reset email with OTP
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
    // ! Handle unexpected send OTP errors
    console.error("Send Password Reset OTP Error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
