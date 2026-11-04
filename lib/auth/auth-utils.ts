// Shared authentication utilities

import { SignJWT } from "jose";
import { NextResponse } from "next/server";
import { env } from "@/lib/env";

/**
 * Create a signed JWT token and cookie options.
 * Uses the same secret handling as the original login route.
 */
export async function createJwtToken(user: {
  userId: string;
  name: string;
  role: string;
  status: string;
}, rememberMe?: boolean) {
  const secretKey = env.JWT_SECRET;
  if (!secretKey) {
    throw new Error("JWT secret is missing");
  }
  const secret = new TextEncoder().encode(secretKey);
  // Access token: always 15 minutes regardless of rememberMe
  // rememberMe is handled by the refresh token (30 days)
  const expiresIn = "15m";
  const token = await new SignJWT({
    userId: user.userId,
    name: user.name,
    role: user.role,
    status: user.status,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secret);

  // Cookie max-age: 15 minutes (matches JWT expiry)
  // rememberMe only affects refresh token lifetime (30 days)
  const maxAge = 15 * 60; // 900 seconds
  const cookieOptions = {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "strict" as const,
    maxAge,
    path: "/",
  };

  return { token, cookieOptions };
}

/**
 * Generate a numeric OTP and its expiry date.
 * @param minutes Validity period in minutes (default 2).
 */
export function generateOtp(minutes: number = 2) {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + minutes * 60 * 1000);
  return { otp, expiresAt };
}

/**
 * Mask an email address for safe return to the client.
 */
export function maskEmail(email: string): string {
  const [localPart, domain] = email.split("@");
  if (!domain) return email;
  if (localPart.length <= 2) {
    return `${localPart[0]}***@${domain}`;
  }
  return `${localPart.substring(0, 2)}${"*".repeat(localPart.length - 2)}@${domain}`;
}

