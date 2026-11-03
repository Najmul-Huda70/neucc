import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SignJWT } from "jose";
import { env } from "@/lib/env";
import { verifyOtpSchema } from "@/lib/validationSchema";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    
    // Zod Validation Check
    const validationResult = verifyOtpSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: validationResult.error.issues[0].message },
        { status: 400 }
      );
    }

    const { email, otp } = validationResult.data;
    const cleanEmail = email.toLowerCase();
    const cleanOtp = otp;

    const record = await prisma.otpVerification.findUnique({
      where: { email: cleanEmail },
    });

    if (!record) {
      return NextResponse.json(
        { error: "Invalid request or OTP expired" },
        { status: 400 }
      );
    }

    // Check Expiry Time first
    if (new Date() > new Date(record.expiresAt)) {
      return NextResponse.json(
        { error: "OTP has expired. Please request a new one." },
        { status: 400 }
      );
    }

    // Check OTP Match
    if (record.otp !== cleanOtp) {
      const currentAttempts = (record.attempts ?? 0) + 1;
      const MAX_ATTEMPTS = 5;

      if (currentAttempts >= MAX_ATTEMPTS) {
        // Invalidate OTP immediately
        await prisma.otpVerification.delete({
          where: { email: cleanEmail },
        }).catch(() => {});

        return NextResponse.json(
          { error: "Too many incorrect attempts. This OTP has been invalidated. Please request a new one." },
          { status: 400 }
        );
      }

      await prisma.otpVerification.update({
        where: { email: cleanEmail },
        data: { attempts: currentAttempts },
      });

      return NextResponse.json(
        { error: `Invalid OTP code. You have ${MAX_ATTEMPTS - currentAttempts} attempt(s) remaining.` },
        { status: 400 }
      );
    }

    // ১. SECURITY: ওটিপি একবার সফলভাবে ভেরিফাই হলে তা টেবিল থেকে ডিলিট করে দিন
    await prisma.otpVerification.delete({
      where: { email: cleanEmail },
    }).catch(() => {});

    // ২. SECURITY: jose দিয়ে টোকেন তৈরি (মেয়াদ ৫ মিনিট করা হলো)
    const secret = new TextEncoder().encode(env.JWT_SECRET || "fallback_secret_key");
    const verificationToken = await new SignJWT({ email: cleanEmail, verified: true })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("5m")
      .sign(secret);

    const response = NextResponse.json(
      { success: true, message: "Email verified successfully" },
      { status: 200 }
    );

    // ৩. HTTP-only Cookie সেট করা
    response.cookies.set({
      name: "membership_verified",
      value: verificationToken,
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 300,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Verify OTP Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}