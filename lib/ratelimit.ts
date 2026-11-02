// lib/ratelimit.ts
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";
import { env } from "./env";

export const redis = new Redis({
  url: env.UPSTASH_REDIS_REST_URL!,
  token: env.UPSTASH_REDIS_REST_TOKEN!,
});

// ২. সাধারণ API রেট লিমিটার: প্রতি ১ মিনিটে ৩০টি রিকোয়েস্ট (Sliding Window)
export const generalRateLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(30, "1 m"),
  analytics: true,
  prefix: "ratelimit:general",
});

// ৩. লগইন/Auth রেট লিমিটার: প্রতি ৫ মিনিটে সর্বোচ্চ ৫টি রিকোয়েস্ট
export const authRateLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "5 m"),
  analytics: true,
  prefix: "ratelimit:auth",
});