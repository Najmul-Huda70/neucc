"use client";

import React from "react";
import { Mail } from "lucide-react";
import ForgotPasswordNavigation from "./forgotPasswordNavigation";

interface StepSendOtpProps {
  identifier: string;
  setIdentifier: (val: string) => void;
  isLoading: boolean;
  onSubmit: (e: React.FormEvent) => void;
  clearError: () => void;
  onBackToLogin: () => void;
  onGoToClub: () => void;
}

export function StepSendOtp({
  identifier,
  setIdentifier,
  isLoading,
  onSubmit,
  clearError,
  onBackToLogin,
  onGoToClub,
}: StepSendOtpProps) {
  return (
    <div className="w-full max-w-sm flex flex-col items-center">
      <form onSubmit={onSubmit} className="w-full space-y-4">
        <div>
          <label
            htmlFor="identifier"
            className="block text-xs font-semibold mb-1.5"
            style={{ color: "var(--text-primary)" }}
          >
            User ID or Email
          </label>
          <div className="relative">
            <Mail
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: "var(--text-secondary)" }}
            />
            <input
              id="identifier"
              type="text"
              required
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                clearError();
              }}
              placeholder="e.g. 202204000 or user@neu.ac.bd"
              className="w-full py-2.5 pl-10 pr-3.5 rounded-sm border text-sm font-medium outline-none transition-all focus:ring-2 focus:ring-teal-500/50"
              style={{
                backgroundColor: "var(--stat-card-bg)",
                color: "var(--text-primary)",
                borderColor: "var(--btn-secondary-border)",
              }}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 rounded-sm font-semibold text-sm tracking-wide transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer shadow-sm"
          style={{
            backgroundColor: "var(--btn-primary-bg)",
            color: "var(--btn-primary-text)",
          }}
        >
          {isLoading ? "Sending OTP..." : "Send Verification OTP"}
        </button>
      </form>
    <ForgotPasswordNavigation/>
    </div>
  );
}
