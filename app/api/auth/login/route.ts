import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { env } from "@/lib/env";


// শক্তিশালী পাসওয়ার্ড রুল সহ Zod Schema
const loginSchema = z.object({
  userId: z.string().min(1, "User ID is required").transform((val) => val.trim()),
  password: z.string().min(1, "Password is required"),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 digits long.")
    .regex(/[A-Z]/, "New password must contain at least one capital letter.")
    .regex(/[a-z]/, "New password must contain at least one small letter.")
    .regex(/[0-9]/, "New password must contain at least one number.")
    .regex(/[^A-Za-z0-9]/, "New password must contain at least one extra character.")
    .optional(),
  confirmPassword: z.string().optional(),
  rememberMe: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "127.0.0.1";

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

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { message: "Invalid User ID or Password" },
        { status: 401 }
      );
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
          status: "ACTIVE",
        },
      });
    }

    const secretKey = env.JWT_SECRET;
    if (!secretKey) {
      return NextResponse.json(
        { message: "Internal server error" },
        { status: 500 }
      );
    }

    const secret = new TextEncoder().encode(secretKey);
    const jwtExpiresIn = rememberMe ? "30d" : "1d";
    const maxAgeSeconds = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24;

    const token = await new SignJWT({
      userId: user.userId,
      name: user.name,
      role: user.role,
      status: user.status,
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

    return response;

  } catch (error) {
    console.error("Login Route Error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}