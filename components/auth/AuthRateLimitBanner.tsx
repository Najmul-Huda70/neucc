// components/auth/AuthRateLimitBanner.tsx
"use client";

import React from "react";

interface AuthRateLimitBannerProps {
  isBlocked: boolean;
  countdown: number | null;
  errorMessage?: string;
  formatCountdown: (seconds: number) => string;
  className?: string;
}

/**
 * Single Source of Truth (SSOT) Rate Limit Warning Banner
 * Displays the dynamic IP block countdown across Login, Forgot Password, and Membership forms.
 */
export default function AuthRateLimitBanner({
  isBlocked,
  countdown,
  errorMessage,
  formatCountdown,
  className = "w-full max-w-sm mb-6",
}: AuthRateLimitBannerProps) {
  if (!isBlocked || countdown === null || countdown <= 0) return null;

  return (
    <div
      className={`${className} p-3 rounded-sm text-sm text-center font-semibold bg-red-500/10 border border-red-500/20`}
      style={{ color: "var(--text-important)" }}
    >
      Too many requests from your IP address. Please try again after{" "}
      <span className="font-mono tracking-wider font-bold">
        {formatCountdown(countdown)}
      </span>{" "}
      minute(s).
    </div>
  );
}
