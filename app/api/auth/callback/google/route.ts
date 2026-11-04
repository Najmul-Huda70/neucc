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

  // 1. Anti-CSRF OAuth State verification
  const cookieStore = await cookies();
  const storedState = cookieStore.get("oauth_state")?.value;

  if (!state || !storedState || state !== storedState) {
    return NextResponse.redirect(new URL("/login?error=invalid_state", req.url));
  }

  if (!code) {
    return NextResponse.redirect(new URL("/login?error=no_code", req.url));
  }

  try {
    // 2. Google-এর সাথে Code এক্সচেঞ্জ করে Access Token আনা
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

    // 3. Access Token দিয়ে ইউজারের Google Profile Information নেওয়া
    const userProfileResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });

    const googleUser = await userProfileResponse.json();
    const userEmail = googleUser.email?.toLowerCase();

    // 4. ডাটাবেজে ইমেইল দিয়ে ইউজার চেক করা
    const existingUser = await prisma.user.findUnique({
      where: { email: userEmail },
    });

    // ডাটাবেজে না থাকলে লগইন বাতিল (কারণ শুধু রেজিস্টার্ড সদস্যরা লগইন করতে পারবে)
    if (!existingUser) {
      return NextResponse.redirect(
        new URL("/login?error=user_not_found", req.url)
      );
    }

    // একাউন্ট যদি ACTIVE না থাকে
    if (existingUser.status !== "ACTIVE") {
      return NextResponse.redirect(
        new URL("/login?error=account_deactivated", req.url)
      );
    }

    // 5. JWT Access Token জেনারেট করা (jose দিয়ে standard format)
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

    // 6. ড্যাশবোর্ডে রিডাইরেক্ট রেসপন্স
    const response = NextResponse.redirect(new URL("/dashboard", req.url));

    // কুকিতে Access Token সেট করা
    response.cookies.set("token", token, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 15 * 60, // 15 minutes (refresh token handles long-lived sessions)
      path: "/",
    });

    // 7. 30-day Refresh Token জেনারেট ও কুকিতে সেট করা
    const refreshTokenData = await createRefreshToken(existingUser.userId, req, { rememberMe: true });
    response.cookies.set(
      REFRESH_TOKEN_COOKIE,
      refreshTokenData.rawToken,
      refreshTokenData.cookieOptions
    );

    // 8. ব্যবহৃত oauth_state কুকি ডিলিট করা
    response.cookies.delete("oauth_state");

    // 9. Audit log: Google OAuth login
    await logAuthEvent({ userId: existingUser.userId, action: "LOGIN", req });

    return response;
  } catch (error) {
    // Log specific error code for debugging
    const errMsg = error instanceof Error ? error.message : String(error);
    const errCode = (error as { code?: string })?.code ?? "";
    console.error("Google Auth Error:", errCode, errMsg, error);

    // Surface specific DB column error separately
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
