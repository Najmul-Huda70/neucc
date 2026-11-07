import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { env } from "@/lib/env";
import { redis } from "@/lib/ratelimit";
import { logAuthEvent } from "@/lib/auth";
import {
  REFRESH_TOKEN_COOKIE,
  revokeRefreshToken,
} from "@/lib/auth/refresh-token";

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    const rawRefreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;

    // * Blacklist active JWT access token in Redis
    if (token) {
      try {
        const secret = new TextEncoder().encode(env.JWT_SECRET);
        const { payload } = await jwtVerify(token, secret);
        const exp = payload.exp as number | undefined;

        const ttl = exp ? Math.max(exp - Math.floor(Date.now() / 1000), 1) : 86400;
        await redis.set(`blacklist:${token}`, "1", { ex: ttl });

        const userId = (payload.userId ?? payload.sub) as string | undefined;
        if (userId) {
          // * Log user logout audit event
          await logAuthEvent({ userId, action: "LOGOUT", req });
        }
      } catch {
        // ! Ignore invalid token errors during logout
      }
    }

    // * Revoke refresh token session in database
    if (rawRefreshToken) {
      await revokeRefreshToken(rawRefreshToken);
    }

    const response = NextResponse.json(
      { message: "Logged out successfully" },
      { status: 200 }
    );

    // * Clear authentication cookies on response
    response.cookies.set("token", "", {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 0,
      expires: new Date(0),
      path: "/",
    });

    response.cookies.delete(REFRESH_TOKEN_COOKIE);

    return response;
  } catch (error) {
    // ! Handle unexpected logout error
    console.error("Logout error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
