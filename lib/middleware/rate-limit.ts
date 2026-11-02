import { NextResponse } from "next/server";

/**
 * Simple in‑memory rate limiter.
 * Stores a record per key with a request count and the timestamp of the first request.
 * When the count exceeds `maxAttempts` within `windowMs`, the request is rejected with 429.
 *
 * This is lightweight and works without external dependencies. If the project already
 * uses a Redis‑backed limiter (see `proxy.ts`), you can replace this implementation
 * with that service later.
 */
interface RateRecord {
  count: number;
  firstTimestamp: number; // ms since epoch
}

const store = new Map<string, RateRecord>();

/**
 * Configuration for a single rate‑limit rule.
 */
export interface RateLimitOptions {
  /** Maximum number of allowed requests within the window. */
  maxAttempts: number;
  /** Window length in milliseconds. */
  windowMs: number;
}

/**
 * Factory that creates a wrapper around an API handler.
 *
 * @param handler       The original route handler (e.g. the `POST` function).
 * @param keyExtractor  Function that returns a unique key for the request –
 *                      typically an IP address or an identifier such as email.
 * @param options       Optional rate‑limit configuration. Defaults to 5 attempts
 *                      per 10 minutes.
 * @returns             A new handler that applies the rate‑limit before invoking
 *                      `handler`. If the limit is exceeded, a 429 response is
 *                      returned immediately.
 */
export function withRateLimit(
  handler: (req: Request) => Promise<any>,
  keyExtractor: (req: Request) => string | Promise<string>,
  options: RateLimitOptions = { maxAttempts: 5, windowMs: 10 * 60 * 1000 }
) {
  return async (req: Request) => {
    const keyRaw = keyExtractor(req);
    const key = typeof keyRaw === "string" ? keyRaw : await keyRaw;
    const now = Date.now();
    const record = store.get(key);

    if (!record) {
      // First request for this key – initialise the record.
      store.set(key, { count: 1, firstTimestamp: now });
    } else {
      // Reset the window if it has passed.
      if (now - record.firstTimestamp > options.windowMs) {
        record.count = 1;
        record.firstTimestamp = now;
      } else {
        record.count++;
      }
    }

    const current = store.get(key)!;
    if (current.count > options.maxAttempts) {
      const retryAfterSec = Math.ceil(
        (current.firstTimestamp + options.windowMs - now) / 1000
      );
      return NextResponse.json(
        {
          success: false,
          error: "Too many requests – please try again later.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": retryAfterSec.toString(),
          },
        }
      );
    }

    // Within limit – forward to the actual handler.
    return handler(req);
  };
}
