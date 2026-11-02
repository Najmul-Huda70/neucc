// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { generalRateLimiter, authRateLimiter, redis } from "./lib/ratelimit";

const PRIVATE_PATH_PREFIX = "/dashboard";
const ADMIN_ONLY_PATHS = [
  "/dashboard/committees",
  "/dashboard/users",
  "/dashboard/sarok",
  "/dashboard/messages",
  "/dashboard/system-settings",
];
const MODERATOR_OR_ADMIN_PATHS = [
  "/dashboard/events",
  "/dashboard/notice",
  "/dashboard/gallery",
  "/dashboard/sponsors",
];

async function verifyToken(token: string) {
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    return { valid: true, payload };
  } catch {
    return { valid: false, payload: null };
  }
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // ক্লায়েন্ট আইপি বের করা
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "127.0.0.1";

// ১. API রুট রেট লিমিটিং (Redis দিয়ে)
if (pathname.startsWith("/api")) {
  if (pathname.startsWith("/api/auth")) {
    const penaltyKey = `penalty:auth:${ip}`;
    const ttlRemaining = await redis.ttl(penaltyKey);

    // ১. ইউজার অলরেডি পেনাল্টি ব্লকে থাকলে ডায়নামিক মিনিট ও সেকেন্ড দেখাবে
    if (ttlRemaining > 0) {
      const minutes = Math.floor(ttlRemaining / 60);
      const seconds = ttlRemaining % 60;
      // প্যাডিং দিয়ে সুন্দর mm:ss ফরম্যাট (যেমন: 04:35)
      const formattedTime = `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;

      return NextResponse.json(
        {
          success: false,
          message: `Too many login attempts. Please try again after ${formattedTime} minute(s).`,
        },
        {
          status: 429,
          headers: {
            "Retry-After": ttlRemaining.toString(),
          },
        }
      );
    }

    // ২. Auth endpoints: প্রতি ৫ মিনিটে সর্বোচ্চ ৫টি attempt চেক
    const { success, limit, remaining, reset } = await authRateLimiter.limit(ip);

   if (!success) {
      const PENALTY_SECONDS = 5 * 60; // ৩০০ সেকেন্ড (৫ মিনিট)
      await redis.set(penaltyKey, "blocked", { ex: PENALTY_SECONDS });

      // ডাইনামিক mm:ss ফরম্যাট ক্যালকুলেশন
      const initialMinutes = Math.floor(PENALTY_SECONDS / 60);
      const initialSeconds = PENALTY_SECONDS % 60;
      const formattedInitialTime = `${initialMinutes.toString().padStart(2, "0")}:${initialSeconds.toString().padStart(2, "0")}`;

      return NextResponse.json(
        {
          success: false,
          message: `Too many login attempts. You are blocked. Please try again after ${formattedInitialTime} minute(s).`,
        },
        {
          status: 429,
          headers: {
            "Retry-After": PENALTY_SECONDS.toString(),
            "X-RateLimit-Limit": limit.toString(),
            "X-RateLimit-Remaining": remaining.toString(),
            "X-RateLimit-Reset": reset.toString(),
          },
        }
      );
    }
  } else {
    // General API: ৩০ রিকোয়েস্ট প্রতি ১ মিনিটে
    const { success, limit, remaining, reset } = await generalRateLimiter.limit(ip);

    if (!success) {
      const retryAfterSeconds = Math.max(1, Math.ceil((reset - Date.now()) / 1000));
      const minutes = Math.floor(retryAfterSeconds / 60);
      const seconds = retryAfterSeconds % 60;
      const formattedTime = `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;

      return NextResponse.json(
        {
          success: false,
          message: `Too many requests. Limit exceeded. Please try again after ${formattedTime}.`,
        },
        {
          status: 429,
          headers: {
            "Retry-After": retryAfterSeconds.toString(),
            "X-RateLimit-Limit": limit.toString(),
            "X-RateLimit-Remaining": remaining.toString(),
            "X-RateLimit-Reset": reset.toString(),
          },
        }
      );
    }
  }

  return NextResponse.next();
}

  const token = req.cookies.get("token")?.value;

  // ২. Login Page Check
  if (pathname === "/login") {
    if (token) {
      const { valid } = await verifyToken(token);
      if (valid) {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
      const response = NextResponse.next();
      response.cookies.delete("token");
      return response;
    }
    return NextResponse.next();
  }

  // ৩. Private Routes Check (/dashboard*)
  if (pathname.startsWith(PRIVATE_PATH_PREFIX)) {
    if (!token) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const { valid, payload } = await verifyToken(token);

    if (!valid || !payload) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);

      const response = NextResponse.redirect(loginUrl);
      response.cookies.delete("token");
      return response;
    }

    // ৪. Role-Based Access Control (RBAC)
    const userRole = payload.role as string;

    const isAdminRoute = ADMIN_ONLY_PATHS.some((path) =>
      pathname.startsWith(path)
    );
    if (isAdminRoute && userRole !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    const isModeratorOrAdminRoute = MODERATOR_OR_ADMIN_PATHS.some((path) =>
      pathname.startsWith(path)
    );
    if (
      isModeratorOrAdminRoute &&
      !["ADMIN", "MODERATOR"].includes(userRole)
    ) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/api/:path*"],
};