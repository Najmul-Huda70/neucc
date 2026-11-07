import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SignJWT } from "jose";
import { env } from "@/lib/env";
import { verifyOtpSchema } from "@/lib/validationSchema";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    
    // * Validate OTP verification request payload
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

    // ? Fetch OTP verification record by email
    const record = await prisma.otpVerification.findUnique({
      where: { email: cleanEmail },
    });

    if (!record) {
      return NextResponse.json(
        { error: "Invalid request or OTP expired" },
        { status: 400 }
      );
    }

    // ! Check if OTP code has expired
    if (new Date() > new Date(record.expiresAt)) {
      return NextResponse.json(
        { error: "OTP has expired. Please request a new one." },
        { status: 400 }
      );
    }

    // ? Verify submitted OTP code
    if (record.otp !== cleanOtp) {
      const currentAttempts = (record.attempts ?? 0) + 1;
      const MAX_ATTEMPTS = 5;

      // ! Invalidate OTP after maximum failed attempts
      if (currentAttempts >= MAX_ATTEMPTS) {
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

    // * Delete verified OTP record from database
    await prisma.otpVerification.delete({
      where: { email: cleanEmail },
    }).catch(() => {});

    // * Sign temporary email verification JWT
    const secret = new TextEncoder().encode(env.JWT_SECRET || "fallback_secret_key");
    const verificationToken = await new SignJWT({ email: cleanEmail, verified: true })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("5m")
      .sign(secret);

    const sessionExpiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    const response = NextResponse.json(
      {
        success: true,
        message: "Email verified successfully",
        expiresAt: sessionExpiresAt,
      },
      { status: 200 }
    );

    // * Set secure membership verification cookie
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
    // ! Handle unexpected OTP verification error
    console.error("Verify OTP Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
