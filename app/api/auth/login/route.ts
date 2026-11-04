import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import { prisma } from "@/lib/prisma";
import { env } from "@/lib/env";
import { loginSchema } from "@/lib/validationSchema";
import { logAuthEvent } from "@/lib/auth";
import { createRefreshToken, REFRESH_TOKEN_COOKIE } from "@/lib/auth/refresh-token";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validation = loginSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { message: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { userId, password, newPassword, confirmPassword, rememberMe } = validation.data;

    const user = await prisma.user.findUnique({
      where: { userId },
    });

    if (!user) {
      return NextResponse.json(
        { message: "Invalid User ID or Password" },
        { status: 401 }
      );
    }

    if (user.status === "CLOSED" || user.status === "DEACTIVATED") {
      return NextResponse.json(
        { message: `Your account is ${user.status.toLowerCase()}. You cannot login.` },
        { status: 403 }
      );
    }

    // Account Lockout check (10 consecutive failed attempts => 15 mins lock)
    if (user.lockedUntil && new Date() < new Date(user.lockedUntil)) {
      const remainingMinutes = Math.ceil(
        (new Date(user.lockedUntil).getTime() - Date.now()) / (60 * 1000)
      );
      return NextResponse.json(
        { message: `Account is temporarily locked due to too many failed login attempts. Please try again after ${remainingMinutes} minute(s).` },
        { status: 423 }
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      const currentAttempts = (user.failedLoginAttempts ?? 0) + 1;
      const MAX_FAILED_ATTEMPTS = 10;
      const LOCKOUT_MINUTES = 15;

      if (currentAttempts >= MAX_FAILED_ATTEMPTS) {
        const lockoutUntil = new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000);
        await prisma.user.update({
          where: { userId: user.userId },
          data: {
            failedLoginAttempts: 0,
            lockedUntil: lockoutUntil,
          },
        });

        return NextResponse.json(
          { message: `Account locked for ${LOCKOUT_MINUTES} minutes due to ${MAX_FAILED_ATTEMPTS} consecutive failed login attempts.` },
          { status: 423 }
        );
      }

      await prisma.user.update({
        where: { userId: user.userId },
        data: { failedLoginAttempts: currentAttempts },
      });

      return NextResponse.json(
        { message: `Invalid User ID or Password. (${MAX_FAILED_ATTEMPTS - currentAttempts} attempt(s) remaining before account lockout)` },
        { status: 401 }
      );
    }

    // Reset failed login attempts and clear lockout on successful login
    if ((user.failedLoginAttempts ?? 0) > 0 || user.lockedUntil) {
      await prisma.user.update({
        where: { userId: user.userId },
        data: {
          failedLoginAttempts: 0,
          lockedUntil: null,
        },
      });
    }

    // Check if first-time password change is required
    if (!user.isPasswordChanged) {
      if (!newPassword || !confirmPassword) {
        return NextResponse.json(
          { 
            requirePasswordChange: true, 
            message: "First-time login: Please create a secure new password." 
          },
          { status: 200 }
        );
      }

      if (newPassword !== confirmPassword) {
        return NextResponse.json(
          { message: "New passwords do not match." },
          { status: 400 }
        );
      }

      // Hash new password and update user status
      const hashedNewPassword = await bcrypt.hash(newPassword, 10);
      await prisma.user.update({
        where: { userId: user.userId },
        data: {
          password: hashedNewPassword,
          isPasswordChanged: true,
        },
      });

      // Audit log: Password changed on first login
      await logAuthEvent({ userId: user.userId, action: "PASSWORD_RESET", req });
    }

    const secretKey = env.JWT_SECRET;
    if (!secretKey) {
      return NextResponse.json(
        { message: "Internal server error" },
        { status: 500 }
      );
    }

    // ১. প্রথমে Refresh Token তৈরি করে ডাটাবেজে সেভ করা এবং তার id (sid) নেওয়া
    const refreshTokenData = await createRefreshToken(user.userId, req, { rememberMe });

    const secret = new TextEncoder().encode(secretKey);
    const jwtExpiresIn = "15m";
    const maxAgeSeconds = 15 * 60; // 900 seconds

    // ২. এখন `refreshTokenData.id`-কে `sid` হিসেবে access_token-এর ভেতরে পাস করা
    const token = await new SignJWT({
      userId: user.userId,
      name: user.name,
      role: user.role,
      status: user.status,
      sid: refreshTokenData.id, // <--- এখানে রিফ্রেশ টোকেনের ডাটাবেজ আইডি যুক্ত করা হলো
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime(jwtExpiresIn)
      .sign(secret);

    const response = NextResponse.json(
      {
        message: "Login successful",
        user: {
          userId: user.userId,
          name: user.name,
          role: user.role,
        },
      },
      { status: 200 }
    );

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: maxAgeSeconds,
      path: "/",
    });

    // Set Refresh Token cookie
    response.cookies.set(REFRESH_TOKEN_COOKIE, refreshTokenData.rawToken, refreshTokenData.cookieOptions);

    // Audit log: Successful user login
    await logAuthEvent({ userId: user.userId, action: "LOGIN", req });

    return response;

  } catch (error) {
    console.error("Login Route Error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}