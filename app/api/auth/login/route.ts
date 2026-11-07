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

    // * Validate login request payload
    const validation = loginSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { message: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { userId, password, newPassword, confirmPassword, rememberMe } = validation.data;

    // ? Find user by unique ID
    const user = await prisma.user.findUnique({
      where: { userId },
    });

    if (!user) {
      return NextResponse.json(
        { message: "Invalid User ID or Password" },
        { status: 401 }
      );
    }

    // ! Block closed or deactivated accounts
    if (user.status === "CLOSED" || user.status === "DEACTIVATED") {
      return NextResponse.json(
        { message: `Your account is ${user.status.toLowerCase()}. You cannot login.` },
        { status: 403 }
      );
    }

    // ! Check temporary account lockout status
    if (user.lockedUntil && new Date() < new Date(user.lockedUntil)) {
      const remainingMinutes = Math.ceil(
        (new Date(user.lockedUntil).getTime() - Date.now()) / (60 * 1000)
      );
      return NextResponse.json(
        { message: `Account is temporarily locked due to too many failed login attempts. Please try again after ${remainingMinutes} minute(s).` },
        { status: 423 }
      );
    }

    // ? Verify password against stored hash
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      const currentAttempts = (user.failedLoginAttempts ?? 0) + 1;
      const MAX_FAILED_ATTEMPTS = 10;
      const LOCKOUT_MINUTES = 15;

      // ! Handle account lockout on max attempts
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

    // * Reset failed attempts on successful login
    if ((user.failedLoginAttempts ?? 0) > 0 || user.lockedUntil) {
      await prisma.user.update({
        where: { userId: user.userId },
        data: {
          failedLoginAttempts: 0,
          lockedUntil: null,
        },
      });
    }

    // ? Handle required first-time password change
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

      // * Hash password and mark changed
      const hashedNewPassword = await bcrypt.hash(newPassword, 10);
      await prisma.user.update({
        where: { userId: user.userId },
        data: {
          password: hashedNewPassword,
          isPasswordChanged: true,
        },
      });

      // * Record password change audit event
      await logAuthEvent({ userId: user.userId, action: "PASSWORD_RESET", req });
    }

    // ! Validate JWT secret key configuration
    const secretKey = env.JWT_SECRET;
    if (!secretKey) {
      return NextResponse.json(
        { message: "Internal server error" },
        { status: 500 }
      );
    }

    // * Create database refresh token session
    const refreshTokenData = await createRefreshToken(user.userId, req, { rememberMe });

    const secret = new TextEncoder().encode(secretKey);
    const jwtExpiresIn = "15m";
    const maxAgeSeconds = 15 * 60;

    // * Generate signed JWT access token
    const token = await new SignJWT({
      userId: user.userId,
      name: user.name,
      role: user.role,
      status: user.status,
      sid: refreshTokenData.id,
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

    // * Set access and refresh token cookies
    response.cookies.set("token", token, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: maxAgeSeconds,
      path: "/",
    });

    response.cookies.set(REFRESH_TOKEN_COOKIE, refreshTokenData.rawToken, refreshTokenData.cookieOptions);

    // * Record successful login audit event
    await logAuthEvent({ userId: user.userId, action: "LOGIN", req });

    return response;

  } catch (error) {
    // ! Handle and log unexpected server errors
    console.error("Login Route Error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
