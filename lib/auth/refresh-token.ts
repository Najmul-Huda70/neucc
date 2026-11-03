import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { env } from "@/lib/env";
import { SignJWT } from "jose";
import { getClientIp, getUserAgent } from "./audit";

export const REFRESH_TOKEN_COOKIE = "refreshToken";
export const REFRESH_TOKEN_EXPIRY_DAYS = 30;
export const REFRESH_TOKEN_MAX_AGE_SECONDS = REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60;

/**
 * Hash a raw refresh token using SHA-256 for secure storage in the database.
 */
export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/**
 * Generate a new random refresh token, hash it, store it in DB with device/IP metadata, and return raw token & cookie options.
 */
export async function createRefreshToken(userId: string, req?: Request) {
  const rawToken = crypto.randomBytes(40).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_MAX_AGE_SECONDS * 1000);

  const ip = req ? getClientIp(req) : undefined;
  const userAgent = req ? getUserAgent(req) : undefined;

  await prisma.refreshToken.create({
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
    maxAge: REFRESH_TOKEN_MAX_AGE_SECONDS,
    path: "/",
  };

  return { rawToken, cookieOptions, expiresAt };
}

/**
 * Rotate refresh token: verify existing token from DB, invalidate it, and issue a new pair of access & refresh tokens.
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

  // Delete used token to prevent replay / reuse
  await prisma.refreshToken.delete({
    where: { id: existingRecord.id },
  }).catch(() => {});

  // Create new refresh token (30 days) with current request metadata
  const newRefreshToken = await createRefreshToken(user.userId, req);

  // Create new access token (1 day)
  const secretKey = env.JWT_SECRET;
  if (!secretKey) throw new Error("JWT_SECRET is missing");
  const secret = new TextEncoder().encode(secretKey);

  const newAccessToken = await new SignJWT({
    userId: user.userId,
    name: user.name,
    role: user.role,
    status: user.status,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1d")
    .sign(secret);

  const accessTokenCookieOptions = {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "strict" as const,
    maxAge: 24 * 60 * 60,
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
