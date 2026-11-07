import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendMembershipOtpEmail } from "@/lib/mailer";
import { getSystemSettings } from "@/lib/services/system-settings";
import { sendOtpSchema } from "@/lib/validationSchema";

export async function POST(req: Request) {
  try {
    // ? Verify if membership registration is open
    const settingsRes = await getSystemSettings();
    if (!settingsRes.success || !settingsRes.data?.isMembershipOpen) {
      return NextResponse.json(
        { error: "Membership registration is currently closed by the admin." },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => null);

    // * Validate send OTP request payload
    const validationResult = sendOtpSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: validationResult.error.issues[0].message },
        { status: 400 }
      );
    }

    const { email } = validationResult.data;
    const cleanEmail = email.toLowerCase();

    // ? Check if email is already registered
    const existingUser = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "This email is already registered." },
        { status: 400 }
      );
    }

    // * Generate OTP and store in database
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await prisma.otpVerification.upsert({
      where: { email: cleanEmail },
      update: { otp, expiresAt, attempts: 0 },
      create: { email: cleanEmail, otp, expiresAt, attempts: 0 },
    });

    // * Send membership verification email with OTP
    await sendMembershipOtpEmail({ email: cleanEmail, otp });

    return NextResponse.json(
      {
        success: true,
        message: "Verification OTP sent to your email",
        expiresAt: expiresAt.toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    // ! Handle unexpected send OTP error
    console.error("Send Membership OTP Error:", error);
    return NextResponse.json(
      { error: "Failed to send OTP" },
      { status: 500 }
    );
  }
}
