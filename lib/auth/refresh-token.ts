import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { env } from "@/lib/env";
import { SignJWT } from "jose";
import { getClientIp, getUserAgent } from "./audit";

export const REFRESH_TOKEN_COOKIE = "refreshToken";
export const REFRESH_TOKEN_REMEMBER_ME_DAYS = 30; // 30 days when "Remember me for a month" is selected
export const REFRESH_TOKEN_DEFAULT_DAYS = 7;       // 7 day when not selected
export const REFRESH_TOKEN_EXPIRY_DAYS = REFRESH_TOKEN_REMEMBER_ME_DAYS; // backwards compatibility
export const REFRESH_TOKEN_MAX_AGE_SECONDS = REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60;

export interface RefreshTokenOptions {
  rememberMe?: boolean;
  expiryDays?: number;
}

/**
 * Hash a raw refresh token using SHA-256 for secure storage in the database.
 */
export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/**
 * Generate a new random refresh token, hash it, store it in DB with device/IP metadata, and return raw token, cookie options, and database record id (sid).
 * Expiry is dynamic based on `rememberMe` (30 days vs 7 days) or custom `expiryDays`.
 */
export async function createRefreshToken(
  userId: string,
  req?: Request,
  options?: RefreshTokenOptions | boolean
) {
  let days = REFRESH_TOKEN_DEFAULT_DAYS;
  if (typeof options === "boolean") {
    days = options ? REFRESH_TOKEN_REMEMBER_ME_DAYS : REFRESH_TOKEN_DEFAULT_DAYS;
  } else if (options?.expiryDays) {
    days = options.expiryDays;
  } else if (options?.rememberMe !== undefined) {
    days = options.rememberMe ? REFRESH_TOKEN_REMEMBER_ME_DAYS : REFRESH_TOKEN_DEFAULT_DAYS;
  }

  const maxAgeSeconds = days * 24 * 60 * 60;
  const rawToken = crypto.randomBytes(40).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + maxAgeSeconds * 1000);

  const ip = req ? getClientIp(req) : undefined;
  const userAgent = req ? getUserAgent(req) : undefined;

  // ডাটাবেজে রেকর্ড তৈরি করে পুরো রেকর্ডটি সেভ করা হলো যাতে id পাওয়া যায়
  const refreshTokenRecord = await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash,
      ip,
      userAgent,
      expiresAt,
    },
  });

  const cookieOptions = {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "strict" as const,
    maxAge: maxAgeSeconds,
    path: "/",
  };

  return { 
    id: refreshTokenRecord.id, // sid হিসেবে ব্যবহার করার জন্য id রিটার্ন করা হলো
    rawToken, 
    cookieOptions, 
    expiresAt 
  };
}

/**
 * Rotate refresh token: verify existing token from DB, invalidate it, and issue a new pair of access & refresh tokens.
 * Inherits the original lifespan of the token (e.g., 30 days if rememberMe was true, 7 days otherwise).
 */
export async function rotateRefreshToken(rawToken: string, req?: Request) {
  const tokenHash = hashToken(rawToken);

  const existingRecord = await prisma.refreshToken.findFirst({
    where: {
      tokenHash,
      expiresAt: { gt: new Date() },
    },
    include: {
      user: true,
    },
  });

  if (!existingRecord || !existingRecord.user) {
    return null;
  }

  const { user } = existingRecord;

  // Inactive or closed accounts cannot refresh
  if (user.status === "CLOSED" || user.status === "DEACTIVATED") {
    await prisma.refreshToken.delete({ where: { id: existingRecord.id } }).catch(() => {});
    return null;
  }

  // Calculate original lifespan to preserve rememberMe setting across rotations
  const originalLifespanMs =
    existingRecord.expiresAt.getTime() - existingRecord.createdAt.getTime();
  const expiryDays = Math.max(
    1,
    Math.round(originalLifespanMs / (1000 * 60 * 60 * 24))
  );

  // Delete used token to prevent replay / reuse
  await prisma.refreshToken.delete({
    where: { id: existingRecord.id },
  }).catch(() => {});

  // Create new refresh token preserving the original duration (e.g. 30 days or 7 days)
  const newRefreshToken = await createRefreshToken(user.userId, req, { expiryDays });

  // Create new access token (15 minutes) with sid
  const secretKey = env.JWT_SECRET;
  if (!secretKey) throw new Error("JWT_SECRET is missing");
  const secret = new TextEncoder().encode(secretKey);

  const newAccessToken = await new SignJWT({
    userId: user.userId,
    name: user.name,
    role: user.role,
    status: user.status,
    sid: newRefreshToken.id, // টোকেন রিফ্রেশ করার সময়ও নতুন সেশনের id (sid) পাস করা হলো
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(secret);

  const accessTokenCookieOptions = {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "strict" as const,
    maxAge: 15 * 60, // 15 minutes
    path: "/",
  };

  return {
    user: {
      userId: user.userId,
      name: user.name,
      role: user.role,
    },
    newAccessToken,
    accessTokenCookieOptions,
    newRefreshToken: newRefreshToken.rawToken,
    refreshTokenCookieOptions: newRefreshToken.cookieOptions,
  };
}

/**
 * Revoke a refresh token from database (e.g. on user logout)
 */
export async function revokeRefreshToken(rawToken: string) {
  try {
    const tokenHash = hashToken(rawToken);
    await prisma.refreshToken.deleteMany({
      where: { tokenHash },
    });
  } catch (error) {
    console.error("Failed to revoke refresh token:", error);
  }
}