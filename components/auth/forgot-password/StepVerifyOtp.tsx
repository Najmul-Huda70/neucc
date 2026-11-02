"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound } from "lucide-react";
import {
  forgotPasswordVerifyOtpFormSchema,
  type ForgotPasswordVerifyOtpFormInput,
} from "@/lib/validationSchema";

interface StepVerifyOtpProps {
  otp: string;
  setOtp: (val: string) => void;
  timer: number;
  canResend: boolean;
  isLoading: boolean;
  onSubmit: (e?: React.FormEvent) => void;
  onResendOtp: () => void;
  onBackToStep1: () => void;
  clearError: () => void;
  isBlocked?: boolean;
  countdown?: number | null;
  formatCountdown?: (totalSeconds: number) => string;
}

export function StepVerifyOtp({
  otp,
  setOtp,
  timer,
  canResend,
  isLoading,
  onSubmit,
  onResendOtp,
  onBackToStep1,
  clearError,
  isBlocked = false,
  countdown = null,
  formatCountdown,
}: StepVerifyOtpProps) {
  // Initialize React Hook Form with Zod OTP validation schema
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ForgotPasswordVerifyOtpFormInput>({
    resolver: zodResolver(forgotPasswordVerifyOtpFormSchema),
    defaultValues: {
      otp: otp || "",
    },
  });

  // Synchronize external OTP prop with React Hook Form
  useEffect(() => {
    setValue("otp", otp);
  }, [otp, setValue]);

  // Handle valid OTP verification submission
  const handleValidSubmit = (data: ForgotPasswordVerifyOtpFormInput) => {
    if (isBlocked) return;
    setOtp(data.otp);
    onSubmit();
  };

  return (
    <div className="w-full max-w-sm flex flex-col items-center">
      <form onSubmit={handleSubmit(handleValidSubmit)} className="w-full space-y-4">
        <div>
          <div className="flex items-center justify-between gap-3 mb-1.5">
            <label
              htmlFor="otp"
              className="text-xs font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              6-Digit OTP
            </label>

            <div className="text-xs font-medium">
              {timer > 0 ? (
                <span style={{ color: "var(--text-secondary)" }}>
                  Expires in: {Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, "0")}s
                </span>
              ) : (
                <div className="flex items-center gap-1.5">
                  <span className="text-red-500 font-semibold">Expired!</span>
                  <button
                    type="button"
                    disabled={!canResend || isLoading || isBlocked}
                    onClick={onResendOtp}
                    className="font-semibold hover:underline cursor-pointer disabled:opacity-40"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {isLoading ? "Sending..." : "Resend"}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="relative">
            <KeyRound
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: "var(--text-secondary)" }}
            />
            <input
              id="otp"
              type="text"
              maxLength={6}
              placeholder="123456"
              disabled={timer === 0 || isBlocked}
              {...register("otp", {
                onChange: (e) => {
                  setOtp(e.target.value);
                  clearError();
                },
              })}
              className="w-full py-2.5 pl-10 pr-3.5 rounded-sm border text-sm font-semibold tracking-widest outline-none transition-all focus:ring-2 focus:ring-teal-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: "var(--stat-card-bg)",
                color: "var(--text-primary)",
                borderColor: errors.otp ? "#ef4444" : "var(--btn-secondary-border)",
              }}
            />
          </div>
          {errors.otp && (
            <p className="text-[11px] text-red-500 font-medium mt-1">
              {errors.otp.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading || timer === 0 || isBlocked}
          className="w-full py-3 rounded-sm font-semibold text-sm tracking-wide transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm"
          style={{
            backgroundColor: "var(--btn-primary-bg)",
            color: "var(--btn-primary-text)",
          }}
        >
          {isLoading
            ? "Verifying..."
            : isBlocked && countdown !== null && formatCountdown
            ? `Wait ${formatCountdown(countdown)}`
            : "Verify OTP Code"}
        </button>
      </form>

      {/* Change to userId or Email link */}
      <div className="w-full mt-4 flex items-center justify-between text-xs font-semibold">
        <button
          type="button"
          onClick={onBackToStep1}
          disabled={isBlocked}
          className="hover:underline cursor-pointer transition-opacity opacity-80 hover:opacity-100 disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ color: "var(--text-secondary)" }}
        >
          ← Change to userId or Email
        </button>
      </div>
    </div>
  );
}
