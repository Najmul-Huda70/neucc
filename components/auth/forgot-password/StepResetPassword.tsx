"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Eye, EyeOff, Clock } from "lucide-react";
import {
  resetPasswordFormSchema,
  type ResetPasswordFormInput,
} from "@/lib/validationSchema";
import PasswordRequirements from "@/components/auth/forgot-password/PasswordRequirements";
import ForgotPasswordNavigation from "./forgotPasswordNavigation";

interface StepResetPasswordProps {
  email: string;
  expiresAt: string | Date | null;
  userId?: string;
  otp?: string;
  onSuccess?: () => void;
  onExpire?: () => void;
  isBlocked?: boolean;
  countdown?: number | null;
  formatCountdown?: (totalSeconds: number) => string;
  handleRateLimitError?: (res: Response, json?: any) => boolean;
}

export function StepResetPassword({
  email,
  expiresAt,
  userId = "",
  otp = "",
  onSuccess,
  onExpire,
  isBlocked = false,
  countdown = null,
  formatCountdown,
  handleRateLimitError,
}: StepResetPasswordProps) {
  const router = useRouter();

  // Password visibility toggle states
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Real-time countdown timer states
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isExpired, setIsExpired] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Initialize React Hook Form with Zod schema validation
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormInput>({
    resolver: zodResolver(resetPasswordFormSchema),
    mode: "onChange",
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  // Watch newPassword field in real-time to update the password requirements checklist
  const watchedNewPassword = watch("newPassword", "");

  // Countdown timer implementation using useEffect and setInterval
  useEffect(() => {
    if (!expiresAt) return;

    const calculateRemainingTime = () => {
      const expiryTimestamp = new Date(expiresAt).getTime();
      const currentTimestamp = Date.now();
      const differenceInSeconds = Math.max(
        0,
        Math.floor((expiryTimestamp - currentTimestamp) / 1000)
      );

      setTimeLeft(differenceInSeconds);

      if (differenceInSeconds <= 0) {
        setIsExpired(true);
        if (onExpire) {
          onExpire();
        }
      }
    };

    // Calculate initial remaining time immediately
    calculateRemainingTime();

    // Start 1-second interval
    const intervalId = setInterval(calculateRemainingTime, 1000);

    // Clean up timer on component unmount
    return () => clearInterval(intervalId);
  }, [expiresAt, onExpire]);

  // Helper function to format seconds into MM:SS format
  const formatTime = (totalSeconds: number): string => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${seconds
      .toString()
      .padStart(2, "0")}`;
  };

  // Form submission handler
  const onSubmit = async (data: ResetPasswordFormInput) => {
    if (isBlocked) return;
    setErrorMessage("");

    if (isExpired) {
      const msg = "Time expired. Please start over.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    try {
      // Send password reset request to backend API
      const res = await fetch("/api/auth/forgot-password/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          otp,
          newPassword: data.newPassword.trim(),
        }),
      });

      const responseData = await res.json().catch(() => null);

      if (res.status === 429) {
        if (handleRateLimitError) {
          handleRateLimitError(res, responseData);
        }
        return;
      }

      if (!res.ok) {
        throw new Error(responseData?.message || "Failed to reset password");
      }

      toast.success("Password reset successfully! Redirecting...");

      // Reset form inputs and clear cached session data
      reset();
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("forgot_pwd_state");
        sessionStorage.removeItem("forgot_pwd_step2");
        window.history.replaceState(null, "", window.location.pathname);
      }

      // Execute custom success handler or redirect
      if (onSuccess) {
        onSuccess();
      } else {
        setTimeout(() => {
          router.push("/login");
        }, 1500);
      }
    } catch (err: any) {
      const msg = err.message || "Failed to reset password";
      setErrorMessage(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Top Countdown Timer & User Info Badge */}
      <div className="w-full max-w-xl mb-6 p-3 rounded-md flex flex-wrap items-center justify-between gap-3 bg-opacity-10 border border-teal-500/20 bg-teal-500/5">
        <div className="text-xs">
          <span style={{ color: "var(--text-secondary)" }}>Account: </span>
          <strong className="font-semibold" style={{ color: "var(--text-primary)" }}>
            {email || "User"}
          </strong>
        </div>

        {/* Real-time MM:SS Timer display */}
        <div className="flex items-center gap-1.5 text-xs font-semibold">
          <Clock className="w-4 h-4 text-teal-500" />
          <span style={{ color: "var(--text-secondary)" }}>Expires in: </span>
          <span
            className={`font-mono text-xs ${
              isExpired
                ? "text-red-500 font-bold"
                : "text-teal-400 font-semibold"
            }`}
          >
            {isExpired ? "EXPIRED" : `${formatTime(timeLeft)}s`}
          </span>
        </div>
      </div>

      {/* Simple Text Error (No Card, No Background) */}
      {isExpired && (
        <p className="w-full max-w-xl text-center text-xs font-semibold text-red-500 mb-4">
          Your password reset window has expired. Please restart the process.
        </p>
      )}

      {/* Main Grid: Left checklist and Right Form */}
      <div className="w-full grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-8 md:gap-10 mt-2">
        {/* Left Column: Password Checklist */}
        <div className="w-full flex justify-center md:justify-end">
          <PasswordRequirements password={watchedNewPassword} />
        </div>

        {/* Center Divider */}
        <div className="flex md:flex-col items-center justify-center h-full">
          <span
            className="w-full h-px md:w-px md:h-48"
            style={{ backgroundColor: "var(--btn-secondary-border)" }}
          />
        </div>

        {/* Right Column: New Password Form */}
        <div className="w-full flex justify-center md:justify-start">
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="w-full max-w-[320px] space-y-4"
          >
            {/* New Password Input */}
            <div>
              <label
                htmlFor="newPassword"
                className="block text-xs font-semibold mb-1.5"
                style={{ color: "var(--text-primary)" }}
              >
                New Password
              </label>
              <div className="relative">
                <input
                  id="newPassword"
                  type={showPassword ? "text" : "password"}
                  disabled={isExpired || isSubmitting || isBlocked}
                  placeholder="Enter strong new password"
                  {...register("newPassword")}
                  className="w-full py-2.5 pl-3.5 pr-10 rounded-sm border text-sm font-medium outline-none transition-all focus:ring-2 focus:ring-teal-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: "var(--stat-card-bg)",
                    color: "var(--text-primary)",
                    borderColor: errors.newPassword
                      ? "#ef4444"
                      : "var(--btn-secondary-border)",
                  }}
                />
                <button
                  type="button"
                  disabled={isBlocked}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold opacity-70 hover:opacity-100 transition-opacity cursor-pointer disabled:opacity-40"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.newPassword && (
                <p className="text-[11px] text-red-500 font-medium mt-1">
                  {errors.newPassword.message}
                </p>
              )}
            </div>

            {/* Confirm New Password Input */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-xs font-semibold mb-1.5"
                style={{ color: "var(--text-primary)" }}
              >
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  disabled={isExpired || isSubmitting || isBlocked}
                  placeholder="Re-enter new password"
                  {...register("confirmPassword")}
                  className="w-full py-2.5 pl-3.5 pr-10 rounded-sm border text-sm font-medium outline-none transition-all focus:ring-2 focus:ring-teal-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: "var(--stat-card-bg)",
                    color: "var(--text-primary)",
                    borderColor: errors.confirmPassword
                      ? "#ef4444"
                      : "var(--btn-secondary-border)",
                  }}
                />
                <button
                  type="button"
                  disabled={isBlocked}
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold opacity-70 hover:opacity-100 transition-opacity cursor-pointer disabled:opacity-40"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-[11px] text-red-500 font-medium mt-1">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isExpired || isSubmitting || isBlocked}
              className="w-full py-3 rounded-sm font-semibold text-sm tracking-wide transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm"
              style={{
                backgroundColor: "var(--btn-primary-bg)",
                color: "var(--btn-primary-text)",
              }}
            >
              {isSubmitting
                ? "Updating Password..."
                : isBlocked && countdown !== null && formatCountdown
                ? `Wait ${formatCountdown(countdown)}`
                : "Reset Password"}
            </button>

            {/* Simple Text Error (No Card, No Background) */}
            {errorMessage && (
              <p className="text-xs text-red-500 font-semibold text-center mt-2">
                {errorMessage}
              </p>
            )}
          </form>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="w-full max-w-xl">
        <ForgotPasswordNavigation />
      </div>
    </div>
  );
}
