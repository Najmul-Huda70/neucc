import { NextResponse } from "next/server";
import crypto from "crypto";
import { env } from "@/lib/env";

export async function GET(req: Request) {
  // * Generate anti-CSRF random state nonce
  const state = crypto.randomBytes(32).toString("hex");

  const origin = new URL(req.url).origin;
  const redirectUri = `${origin}/api/auth/callback/google`;
  const rootUrl = "https://accounts.google.com/o/oauth2/v2/auth";

  const options = {
    redirect_uri: redirectUri,
    client_id: env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
    access_type: "offline",
    response_type: "code",
    prompt: "consent",
    state,
    scope: [
      "https://www.googleapis.com/auth/userinfo.profile",
      "https://www.googleapis.com/auth/userinfo.email",
    ].join(" "),
  };

  const qs = new URLSearchParams(options).toString();
  const response = NextResponse.redirect(`${rootUrl}?${qs}`);

  // * Store state parameter in secure cookie
  response.cookies.set("oauth_state", state, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 10 * 60,
    path: "/",
  });

  return response;
}
