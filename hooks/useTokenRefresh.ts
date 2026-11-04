"use client";

/**
 * useTokenRefresh — Silent access token auto-refresh hook
 *
 * Access token expires in 15 minutes.
 * This hook:
 *   1. Proactively calls POST /api/auth/refresh every 14 minutes
 *   2. Also refreshes when the browser tab regains focus (if near expiry)
 *   3. Redirects to /login if refresh token is also expired (401)
 */

import { useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";

const ACCESS_TOKEN_LIFETIME_MS = 15 * 60 * 1000; // 15 minutes
const REFRESH_BEFORE_MS = 60 * 1000;              // refresh 1 minute before expiry → 14 min interval
const REFRESH_INTERVAL_MS = ACCESS_TOKEN_LIFETIME_MS - REFRESH_BEFORE_MS; // 14 minutes

export function useTokenRefresh() {
  const router = useRouter();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastRefreshRef = useRef<number>(Date.now()); // tracks when we last refreshed
  const isRefreshingRef = useRef(false);             // prevents concurrent refreshes

  const redirectToLogin = useCallback(() => {
    router.push("/login?error=session_expired");
  }, [router]);

  /**
   * Core refresh function.
   * Returns true if refresh succeeded, false if session is dead.
   */
  const refresh = useCallback(async (): Promise<boolean> => {
    // Prevent concurrent refresh calls
    if (isRefreshingRef.current) return true;
    isRefreshingRef.current = true;

    try {
      const res = await fetch("/api/auth/refresh", {
        method: "POST",
        credentials: "include", // send HttpOnly cookies
      });

      if (res.ok) {
        lastRefreshRef.current = Date.now();
        return true;
      }

      // 401 = refresh token expired or missing → force logout
      if (res.status === 401) {
        redirectToLogin();
        return false;
      }

      // 5xx server errors — don't logout, will retry next interval
      return true;
    } catch {
      // Network error — don't logout, will retry on next interval or focus
      return true;
    } finally {
      isRefreshingRef.current = false;
    }
  }, [redirectToLogin]);

  /**
   * On tab focus: if more than REFRESH_INTERVAL_MS has passed since last
   * refresh, trigger an immediate refresh (user may have been away for a while).
   */
  const handleVisibilityChange = useCallback(() => {
    if (document.visibilityState === "visible") {
      const elapsed = Date.now() - lastRefreshRef.current;
      if (elapsed >= REFRESH_INTERVAL_MS) {
        refresh();
      }
    }
  }, [refresh]);

  useEffect(() => {
    // 1. Kick off periodic silent refresh every 14 minutes
    intervalRef.current = setInterval(() => {
      refresh();
    }, REFRESH_INTERVAL_MS);

    // 2. Refresh when user returns to the tab after being away
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Cleanup on unmount
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [refresh, handleVisibilityChange]);
}

