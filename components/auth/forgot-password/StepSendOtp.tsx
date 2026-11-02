"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import {
  forgotPasswordSendOtpSchema,
  type ForgotPasswordSendOtpInput,
} from "@/lib/validationSchema";
import ForgotPasswordNavigation from "./forgotPasswordNavigation";

interface StepSendOtpProps {
  identifier: string;
  setIdentifier: (val: string) => void;
  isLoading: boolean;
  onSubmit: (e?: React.FormEvent) => void;
  clearError: () => void;
  onBackToLogin: () => void;
  onGoToClub: () => void;
  isBlocked?: boolean;
  countdown?: number | null;
  formatCountdown?: (totalSeconds: number) => string;
}

export function StepSendOtp({
  identifier,
  setIdentifier,
  isLoading,
  onSubmit,
  clearError,
  isBlocked = false,
  countdown = null,
  formatCountdown,
}: StepSendOtpProps) {
  // Initialize React Hook Form with Zod validation schema
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ForgotPasswordSendOtpInput>({
    resolver: zodResolver(forgotPasswordSendOtpSchema),
    defaultValues: {
      identifier: identifier || "",
    },
  });

  // Synchronize external identifier prop with React Hook Form
  useEffect(() => {
    setValue("identifier", identifier);
  }, [identifier, setValue]);

  // Handle valid form submission
  const handleValidSubmit = (data: ForgotPasswordSendOtpInput) => {
    if (isBlocked) return;
    setIdentifier(data.identifier);
    onSubmit();
  };

  return (
    <div className="w-full max-w-sm flex flex-col items-center">
      <form onSubmit={handleSubmit(handleValidSubmit)} className="w-full space-y-4">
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
              disabled={isLoading || isBlocked}
              placeholder="e.g. 202204000 or user@neu.ac.bd"
              {...register("identifier", {
                onChange: (e) => {
                  setIdentifier(e.target.value);
                  clearError();
                },
              })}
              className="w-full py-2.5 pl-10 pr-3.5 rounded-sm border text-sm font-medium outline-none transition-all focus:ring-2 focus:ring-teal-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: "var(--stat-card-bg)",
                color: "var(--text-primary)",
                borderColor: errors.identifier
                  ? "#ef4444"
                  : "var(--btn-secondary-border)",
              }}
            />
          </div>
          {errors.identifier && (
            <p className="text-[11px] text-red-500 font-medium mt-1">
              {errors.identifier.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading || isBlocked}
          className="w-full py-3 rounded-sm font-semibold text-sm tracking-wide transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm"
          style={{
            backgroundColor: "var(--btn-primary-bg)",
            color: "var(--btn-primary-text)",
          }}
        >
          {isLoading
            ? "Sending OTP..."
            : isBlocked && countdown !== null && formatCountdown
            ? `Wait ${formatCountdown(countdown)}`
            : "Send Verification OTP"}
        </button>
      </form>
      <ForgotPasswordNavigation />
    </div>
  );
}
