import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forgotPasswordVerifyOtpSchema } from "@/lib/validationSchema";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);

    // TODO: Add rate limiting for verification attempts

    // * Validate OTP verification request payload
    const validation = forgotPasswordVerifyOtpSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { message: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { userId, otp } = validation.data;
    const cleanUserId = userId.trim().toUpperCase();
    const cleanOtp = otp.trim();

    // ? Find user by unique ID
    const user = await prisma.user.findUnique({
      where: { userId: cleanUserId },
    });

    // ! Validate user and active OTP existence
    if (!user || !user.resetOtp || !user.resetOtpExpiresAt) {
      return NextResponse.json(
        { message: "Invalid request or OTP expired" },
        { status: 400 }
      );
    }

    // ! Verify OTP expiration timestamp
    if (new Date() > new Date(user.resetOtpExpiresAt)) {
      return NextResponse.json(
        { message: "OTP has expired. Please request a new one." },
        { status: 400 }
      );
    }

    // ? Verify matching OTP code
    if (user.resetOtp !== cleanOtp) {
      const currentAttempts = (user.resetOtpAttempts ?? 0) + 1;
      const MAX_ATTEMPTS = 5;

      // ! Invalidate OTP after maximum failed attempts
      if (currentAttempts >= MAX_ATTEMPTS) {
        await prisma.user.update({
          where: { userId: cleanUserId },
          data: {
            resetOtp: null,
            resetOtpExpiresAt: null,
            resetOtpAttempts: 0,
          },
        });

        return NextResponse.json(
          { message: "Too many incorrect attempts. This OTP has been invalidated. Please request a new one." },
          { status: 400 }
        );
      }

      await prisma.user.update({
        where: { userId: cleanUserId },
        data: { resetOtpAttempts: currentAttempts },
      });

      return NextResponse.json(
        { message: `Invalid OTP code. You have ${MAX_ATTEMPTS - currentAttempts} attempt(s) remaining.` },
        { status: 400 }
      );
    }

    // * Extend OTP validity for password reset
    const extendedExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await prisma.user.update({
      where: { userId: cleanUserId },
      data: {
        resetOtpExpiresAt: extendedExpiresAt,
        resetOtpAttempts: 0,
      },
    });

    return NextResponse.json(
      {
        message: "OTP verified successfully",
        success: true,
        expiresAt: extendedExpiresAt.toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    // ! Handle unexpected OTP verification error
    console.error("Verify OTP Error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
