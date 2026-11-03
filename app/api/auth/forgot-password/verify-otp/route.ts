import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forgotPasswordVerifyOtpSchema } from "@/lib/validationSchema";

export async function POST(req: Request) {
  try {
    // Parse request body safely
    const body = await req.json().catch(() => null);

    // TODO: Add rate-limiting check here if required

    // 1. Validate request body using Zod schema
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

    // Query user record from the database via Prisma
    const user = await prisma.user.findUnique({
      where: { userId: cleanUserId },
    });

    // Verify user existence and active OTP state
    if (!user || !user.resetOtp || !user.resetOtpExpiresAt) {
      return NextResponse.json(
        { message: "Invalid request or OTP expired" },
        { status: 400 }
      );
    }

    // Verify if OTP has already expired
    if (new Date() > new Date(user.resetOtpExpiresAt)) {
      return NextResponse.json(
        { message: "OTP has expired. Please request a new one." },
        { status: 400 }
      );
    }

    // Verify if OTP matches
    if (user.resetOtp !== cleanOtp) {
      const currentAttempts = (user.resetOtpAttempts ?? 0) + 1;
      const MAX_ATTEMPTS = 5;

      if (currentAttempts >= MAX_ATTEMPTS) {
        // Expire the OTP immediately to prevent further brute-force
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

    // Extend validity by 5 minutes from the current time
    const extendedExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

    // Update resetOtpExpiresAt and reset attempts in the database
    await prisma.user.update({
      where: { userId: cleanUserId },
      data: {
        resetOtpExpiresAt: extendedExpiresAt,
        resetOtpAttempts: 0,
      },
    });

    // Return the updated expiresAt timestamp in the JSON response
    return NextResponse.json(
      {
        message: "OTP verified successfully",
        success: true,
        expiresAt: extendedExpiresAt.toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    // TODO: Log error to external error tracking service
    console.error("Verify OTP Error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
