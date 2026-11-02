// lib/hooks/useAuthRateLimit.ts
"use client";

import { useEffect, useState, useCallback } from "react";
import toast from "react-hot-toast";

/**
 * Single Source of Truth (SSOT) Hook for Auth Rate Limiting (IP Penalty)
 * Tracks penalty countdown across Login, Forgot Password, and Membership pages.
 */
export function useAuthRateLimit() {
  const [countdown, setCountdown] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Helper to read cookie value by name on the client
  const getCookie = (name: string): string | null => {
    if (typeof document === "undefined") return null;
    const match = document.cookie.match(new RegExp(`(^|;\\s*)(${name})=([^;]*)`));
    return match ? decodeURIComponent(match[3]) : null;
  };

  // Helper to format remaining seconds into MM:SS format
  const formatCountdown = useCallback((totalSeconds: number): string => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  }, []);

  // 1. On mount: Check for existing auth penalty cookie set by proxy.ts
  useEffect(() => {
    const cookieTtl = getCookie("auth_penalty_ttl");
    if (cookieTtl) {
      const seconds = parseInt(cookieTtl, 10);
      if (!isNaN(seconds) && seconds > 0) {
        setCountdown(seconds);
        setErrorMessage(
          `Too many requests from your IP. Please try again after ${formatCountdown(
            seconds
          )} minute(s).`
        );
      }
    }
  }, [formatCountdown]);

  // 2. Real-time 1-second countdown interval
  useEffect(() => {
    if (countdown === null || countdown <= 0) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(timer);
          setErrorMessage("");
          if (typeof document !== "undefined") {
            document.cookie = "auth_penalty_ttl=; path=/; max-age=0";
          }
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown]);

  // 3. Process API responses to capture 429 rate limit errors
  const handleRateLimitError = useCallback(
    (res: Response, json?: any): boolean => {
      if (res.status === 429) {
        const retryHeader = res.headers.get("Retry-After");
        const seconds = retryHeader ? parseInt(retryHeader, 10) : (json?.retryAfter || 300);
        const msg =
          json?.error ||
          json?.message ||
          `Too many requests from your IP. Please try again after ${formatCountdown(
            seconds
          )} minute(s).`;

        setCountdown(seconds);
        setErrorMessage(msg);

        if (typeof document !== "undefined") {
          document.cookie = `auth_penalty_ttl=${seconds}; path=/; max-age=${seconds}; SameSite=Lax`;
        }

        toast.error(msg, { duration: 6000 });
        return true;
      }
      return false;
    },
    [formatCountdown]
  );

  const isBlocked = countdown !== null && countdown > 0;

  return {
    isBlocked,
    countdown,
    errorMessage,
    setCountdown,
    setErrorMessage,
    formatCountdown,
    handleRateLimitError,
  };
}
