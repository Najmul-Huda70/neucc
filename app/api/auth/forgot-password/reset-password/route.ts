import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { resetPasswordSchema } from "@/lib/validationSchema";
import { logAuthEvent } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);

    // TODO: Implement rate limiting for password reset attempts

    // * Validate reset password request payload
    const validation = resetPasswordSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { message: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { userId, otp, newPassword } = validation.data;
    const cleanUserId = userId.trim().toUpperCase();
    const cleanOtp = otp.trim();

    // ? Find user by unique ID
    const user = await prisma.user.findUnique({
      where: { userId: cleanUserId },
    });

    // ! Verify user OTP session and validity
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

    // ! Check if reset window has expired
    if (new Date() > new Date(user.resetOtpExpiresAt)) {
      return NextResponse.json(
        { message: "Reset window has expired. Please start over." },
        { status: 400 }
      );
    }

    // * Hash new password with bcrypt
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // * Update password and clear OTP fields
    await prisma.user.update({
      where: { userId: cleanUserId },
      data: {
        password: hashedPassword,
        resetOtp: null,
        resetOtpExpiresAt: null,
        isPasswordChanged: true,
      },
    });

    // * Remove residual OTP verification records
    await prisma.otpVerification.deleteMany({
      where: { email: user.email },
    });

    // * Record password reset audit event
    await logAuthEvent({ userId: cleanUserId, action: "PASSWORD_RESET", req });

    const response = NextResponse.json(
      { message: "Password updated successfully. Please log in." },
      { status: 200 }
    );

    // * Clear password reset token cookie
    response.cookies.set({
      name: "password_reset_token",
      value: "",
      path: "/",
      maxAge: 0,
    });

    return response;
  } catch (error) {
    // ! Handle unexpected reset password error
    console.error("Reset Password Error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
