import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    // Parse incoming request body safely
    const body = await req.json().catch(() => null);
    const userId = body?.userId;
    const otp = body?.otp;
    const newPassword = body?.newPassword;

    // TODO: Implement rate limiting for password reset attempts

    // 1. Validate that all required fields are present
    if (!userId || !otp || !newPassword) {
      return NextResponse.json(
        { message: "All fields are required" },
        { status: 400 }
      );
    }

    // 2. Validate that the new password is at least 6 characters long
    if (typeof newPassword !== "string" || newPassword.length < 6) {
      return NextResponse.json(
        { message: "Password must be at least 6 characters long" },
        { status: 400 }
      );
    }

    const cleanUserId = String(userId).trim().toUpperCase();
    const cleanOtp = String(otp).trim();

    // Query user record from PostgreSQL
    const user = await prisma.user.findUnique({
      where: { userId: cleanUserId },
    });

    // 3. Verify user exists, OTP matches, and expiry has not passed
    if (!user || !user.resetOtp || !user.resetOtpExpiresAt) {
      return NextResponse.json(
        { message: "Invalid request or session not found" },
        { status: 400 }
      );
    }

    if (user.resetOtp !== cleanOtp) {
      return NextResponse.json(
        { message: "Invalid OTP code" },
        { status: 400 }
      );
    }

    // Check if the current time has exceeded the extended resetOtpExpiresAt
    if (new Date() > new Date(user.resetOtpExpiresAt)) {
      return NextResponse.json(
        { message: "Reset window has expired. Please start over." },
        { status: 400 }
      );
    }

    // 4. Hash the new password using bcrypt
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // 5. Update user password and permanently delete (মুছে ফেলা) OTP fields in database
    await prisma.user.update({
      where: { userId: cleanUserId },
      data: {
        password: hashedPassword,
        resetOtp: null,
        resetOtpExpiresAt: null,
        isPasswordChanged: true,
      },
    });

    // TODO: Clean up any secondary OTP verification records for this email
    await prisma.otpVerification.deleteMany({
      where: { email: user.email },
    });

    // TODO: Send a security notification email about password reset completion

    const response = NextResponse.json(
      { message: "Password updated successfully. Please log in." },
      { status: 200 }
    );

    // Clear any reset token cookie from the client browser
    response.cookies.set({
      name: "password_reset_token",
      value: "",
      path: "/",
      maxAge: 0,
    });

    return response;
  } catch (error) {
    // TODO: Log unexpected exceptions to monitoring service
    console.error("Reset Password Error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
