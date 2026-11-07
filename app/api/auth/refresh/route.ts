import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  REFRESH_TOKEN_COOKIE,
  rotateRefreshToken,
} from "@/lib/auth/refresh-token";

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();

    // ? Read current refresh token from cookie
    const currentRefreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;

    if (!currentRefreshToken) {
      return NextResponse.json(
        { success: false, message: "No refresh token provided" },
        { status: 401 }
      );
    }

    // * Rotate refresh token and generate access token
    const rotated = await rotateRefreshToken(currentRefreshToken, req);

    if (!rotated) {
      const response = NextResponse.json(
        { success: false, message: "Invalid or expired refresh token" },
        { status: 401 }
      );

      // ! Clear cookies when refresh token is invalid
      response.cookies.delete("token");
      response.cookies.delete(REFRESH_TOKEN_COOKIE);
      return response;
    }

    const response = NextResponse.json(
      {
        success: true,
        message: "Token refreshed successfully",
        user: rotated.user,
      },
      { status: 200 }
    );

    // * Set new authentication cookies on response
    response.cookies.set("token", rotated.newAccessToken, rotated.accessTokenCookieOptions);
    response.cookies.set(REFRESH_TOKEN_COOKIE, rotated.newRefreshToken, rotated.refreshTokenCookieOptions);

    return response;
  } catch (error) {
    // ! Handle unexpected refresh token errors
    console.error("Refresh token error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
