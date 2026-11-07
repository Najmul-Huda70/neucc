import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SignJWT } from "jose";
import { prisma } from "@/lib/prisma";
import { env } from "@/lib/env";
import { logAuthEvent } from "@/lib/auth";
import { createRefreshToken, REFRESH_TOKEN_COOKIE } from "@/lib/auth/refresh-token";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");

  // ! Verify anti-CSRF OAuth state parameter
  const cookieStore = await cookies();
  const storedState = cookieStore.get("oauth_state")?.value;

  if (!state || !storedState || state !== storedState) {
    return NextResponse.redirect(new URL("/login?error=invalid_state", req.url));
  }

  if (!code) {
    return NextResponse.redirect(new URL("/login?error=no_code", req.url));
  }

  try {
    // * Exchange authorization code for Google access token
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
        client_secret: env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: `${new URL(req.url).origin}/api/auth/callback/google`,
        grant_type: "authorization_code",
      }),
    });

    const tokens = await tokenResponse.json();

    if (!tokenResponse.ok) {
      throw new Error(tokens.error_description || "Failed to fetch Google tokens");
    }

    // * Fetch Google user profile information
    const userProfileResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });

    const googleUser = await userProfileResponse.json();
    const userEmail = googleUser.email?.toLowerCase();

    // ? Find registered user by email address
    const existingUser = await prisma.user.findUnique({
      where: { email: userEmail },
    });

    if (!existingUser) {
      return NextResponse.redirect(
        new URL("/login?error=user_not_found", req.url)
      );
    }

    // ! Block inactive user accounts from login
    if (existingUser.status !== "ACTIVE") {
      return NextResponse.redirect(
        new URL("/login?error=account_deactivated", req.url)
      );
    }

    // * Generate signed JWT access token
    const secret = new TextEncoder().encode(env.JWT_SECRET || "fallback_super_secret_key");
    const token = await new SignJWT({
      userId: existingUser.userId,
      name: existingUser.name,
      role: existingUser.role,
      status: existingUser.status,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("15m")
      .sign(secret);

    const response = NextResponse.redirect(new URL("/dashboard", req.url));

    // * Set access and refresh token cookies
    response.cookies.set("token", token, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 15 * 60,
      path: "/",
    });

    const refreshTokenData = await createRefreshToken(existingUser.userId, req, { rememberMe: true });
    response.cookies.set(
      REFRESH_TOKEN_COOKIE,
      refreshTokenData.rawToken,
      refreshTokenData.cookieOptions
    );

    // * Remove consumed OAuth state cookie
    response.cookies.delete("oauth_state");

    // * Record successful login audit event
    await logAuthEvent({ userId: existingUser.userId, action: "LOGIN", req });

    return response;
  } catch (error) {
    // ! Handle OAuth callback error and redirect
    const errMsg = error instanceof Error ? error.message : String(error);
    const errCode = (error as { code?: string })?.code ?? "";
    console.error("Google Auth Error:", errCode, errMsg, error);

    if (errCode === "P2022") {
      console.error(
        "[Google Auth] DB schema mismatch — run `npx prisma db push` to sync the schema."
      );
      return NextResponse.redirect(
        new URL("/login?error=google_auth_failed&reason=db_schema", req.url)
      );
    }

    return NextResponse.redirect(new URL("/login?error=google_auth_failed", req.url));
  }
}
