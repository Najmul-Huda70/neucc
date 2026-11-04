// proxy.ts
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

const AUTH_PAGES = ["/login", "/forgot-password", "/membership"];

async function verifyToken(token: string) {
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);

    // ১. টোকেনের ভেতরে sid থাকলে সরাসরি Redis-এর `blacklist:sid:${sid}` চেক করা
    if (payload && typeof payload.sid === "string") {
      const isSidBlacklisted = await redis.get(`blacklist:sid:${payload.sid}`);
      if (isSidBlacklisted) {
        return { valid: false, payload: null }; // সেশন রিভোক বা ব্ল্যাকলিস্ট করা হলে সাথে সাথে ফেল করবে!
      }
    }

    // ২. পুরানো টোকেন ব্ল্যাকলিস্ট (যদি পুরো টোকেন কখনো ব্ল্যাকলিস্ট হয়ে থাকে)
    const isTokenBlacklisted = await redis.get(`blacklist:${token}`);
    if (isTokenBlacklisted) {
      return { valid: false, payload: null };
    }

    return { valid: true, payload };
  } catch {
    return { valid: false, payload: null };
  }
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Extract client IP
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "127.0.0.1";

  // 1. API Route Rate Limiting
  if (pathname.startsWith("/api")) {
    // Google OAuth callback is a Google-initiated redirect — exempt from rate limiting
    if (pathname === "/api/auth/callback/google") {
      return NextResponse.next();
    }

    if (pathname.startsWith("/api/auth")) {
      const penaltyKey = `penalty:auth:${ip}`;
      const ttlRemaining = await redis.ttl(penaltyKey);

      // Return 429 if IP is already penalized
      if (ttlRemaining > 0) {
        const minutes = Math.floor(ttlRemaining / 60);
        const seconds = ttlRemaining % 60;
        const formattedTime = `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
        const msg = `Too many requests from your IP. Please try again after ${formattedTime} minute(s).`;

        const response = NextResponse.json(
          {
            success: false,
            error: msg,
            message: msg,
            retryAfter: ttlRemaining,
          },
          {
            status: 429,
            headers: {
              "Retry-After": ttlRemaining.toString(),
            },
          }
        );

        response.cookies.set("auth_penalty_ttl", ttlRemaining.toString(), {
          path: "/",
          maxAge: ttlRemaining,
          sameSite: "lax",
        });

        return response;
      }

      // Check Auth endpoints limit (10 attempts per 5 minutes)
      const { success, limit, remaining, reset } = await authRateLimiter.limit(ip);

      if (!success) {
        const PENALTY_SECONDS = 5 * 60; // 300 seconds (5 minutes penalty block)
        await redis.set(penaltyKey, "blocked", { ex: PENALTY_SECONDS });

        const blockMsg = "Too many requests from your IP. You are blocked. Please try again after 05:00 minute(s).";

        const response = NextResponse.json(
          {
            success: false,
            error: blockMsg,
            message: blockMsg,
            retryAfter: PENALTY_SECONDS,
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

        response.cookies.set("auth_penalty_ttl", PENALTY_SECONDS.toString(), {
          path: "/",
          maxAge: PENALTY_SECONDS,
          sameSite: "lax",
        });

        return response;
      }
    } else {
      // General API Rate Limiting: 30 requests per minute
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

  // 2. Auth Pages Check (/login, /forgot-password, /membership)
  const isAuthPage = AUTH_PAGES.some((page) => pathname === page || pathname.startsWith(`${page}/`));
  if (isAuthPage) {
    if (pathname === "/login" && token) {
      const { valid } = await verifyToken(token);
      if (valid) {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
    }

    const response = NextResponse.next();
    if (pathname === "/login" && token) {
      response.cookies.delete("token");
    }

    // Dynamic penalty cookie check across all auth pages (Login, Forgot Password, Membership)
    const ttlRemaining = await redis.ttl(`penalty:auth:${ip}`);
    if (ttlRemaining > 0) {
      response.cookies.set("auth_penalty_ttl", ttlRemaining.toString(), {
        path: "/",
        maxAge: ttlRemaining,
        sameSite: "lax",
      });
    } else {
      response.cookies.delete("auth_penalty_ttl");
    }

    return response;
  }

  // 3. Private Routes Check (/dashboard*)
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
      response.cookies.delete("refreshToken");
      return response;
    }

    // Role-Based Access Control (RBAC)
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
  matcher: [
    "/dashboard/:path*",
    "/login",
    "/forgot-password",
    "/membership",
    "/api/:path*",
  ],
};
