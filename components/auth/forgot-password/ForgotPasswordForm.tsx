"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  StepSendOtp,
  StepVerifyOtp,
  StepResetPassword,
} from ".";
import { useAuthRateLimit } from "@/lib/hooks/useAuthRateLimit";
import AuthRateLimitBanner from "@/components/auth/AuthRateLimitBanner";

export default function ForgotPasswordForm() {
  const router = useRouter();

  // Multi-step State: 1 = Send OTP, 2 = Verify OTP, 3 = New Password
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Single Source of Truth Rate Limiter Hook
  const {
    isBlocked,
    countdown,
    formatCountdown,
    handleRateLimitError,
  } = useAuthRateLimit();

  // Form States
  const [identifier, setIdentifier] = useState("");
  const [userId, setUserId] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [resetOtpExpiresAt, setResetOtpExpiresAt] = useState<string | Date | null>(null);
  const [timer, setTimer] = useState<number>(0);
  const [canResend, setCanResend] = useState<boolean>(false);

  const clearError = () => {
    if (errorMessage) setErrorMessage("");
  };

  useEffect(() => {
    if (step !== 2 || !resetOtpExpiresAt) return;

    const updateTimer = () => {
      const expiresAt = new Date(resetOtpExpiresAt).getTime();
      const now = new Date().getTime();
      const remainingSeconds = Math.max(0, Math.floor((expiresAt - now) / 1000));

      setTimer(remainingSeconds);
      setCanResend(remainingSeconds === 0);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [step, resetOtpExpiresAt]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const currentHash = window.location.hash;
    const saved =
      sessionStorage.getItem("forgot_pwd_state") ||
      sessionStorage.getItem("forgot_pwd_step2");

    if (saved) {
      try {
        const data = JSON.parse(saved);
        setIdentifier(data.identifier || "");
        setUserId(data.userId || "");
        setMaskedEmail(data.maskedEmail || "");
        setOtp(data.otp || "");
        setResetOtpExpiresAt(data.resetOtpExpiresAt || null);

        // Check if token has expired
        const isTimeExpired =
          data.resetOtpExpiresAt &&
          new Date() > new Date(data.resetOtpExpiresAt);

        if (isTimeExpired) {
          sessionStorage.removeItem("forgot_pwd_state");
          sessionStorage.removeItem("forgot_pwd_step2");
          window.history.replaceState(null, "", window.location.pathname);
          setStep(1);
          return;
        }

        // Restore step based on URL hash or saved step
        if (currentHash === "#step-3" && data.userId && data.otp) {
          setStep(3);
        } else if (currentHash === "#step-2" && (data.userId || data.identifier)) {
          setStep(2);
        } else if (data.step === 3 && data.userId && data.otp) {
          window.history.replaceState(null, "", "#step-3");
          setStep(3);
        } else if (data.step === 2 && (data.userId || data.identifier)) {
          window.history.replaceState(null, "", "#step-2");
          setStep(2);
        } else {
          setStep(1);
        }
      } catch {
        sessionStorage.removeItem("forgot_pwd_state");
        sessionStorage.removeItem("forgot_pwd_step2");
        setStep(1);
      }
    } else {
      if (currentHash === "#step-2" || currentHash === "#step-3") {
        window.history.replaceState(null, "", window.location.pathname);
      }
      setStep(1);
    }

    // Handle browser back / forward navigation
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === "#step-3") {
        setStep(3);
      } else if (hash === "#step-2") {
        setStep(2);
      } else {
        setStep(1);
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  // Helper to expire OTP verification on server and clear local session
  const expireOtp = async () => {
    let targetIdentifier = identifier.trim() || userId.trim();
    if (!targetIdentifier && typeof window !== "undefined") {
      const saved =
        sessionStorage.getItem("forgot_pwd_state") ||
        sessionStorage.getItem("forgot_pwd_step2");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          targetIdentifier = parsed.identifier || parsed.userId || "";
        } catch {
          // ignore
        }
      }
    }

    sessionStorage.removeItem("forgot_pwd_state");
    sessionStorage.removeItem("forgot_pwd_step2");
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", window.location.pathname);
    }
    setOtp("");
    setResetOtpExpiresAt(null);
    setTimer(0);
    setCanResend(false);
    clearError();

    if (targetIdentifier) {
      try {
        await fetch("/api/auth/forgot-password/expire-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ identifier: targetIdentifier, userId }),
          keepalive: true,
        });
      } catch (err) {
        console.error("Failed to expire OTP on server:", err);
      }
    }
  };

  const handleBackToLogin = async () => {
    await expireOtp();
    router.push("/login");
  };

  const handleGoToClub = async () => {
    await expireOtp();
    router.push("/");
  };

  const handleBackToStep1 = () => {
    sessionStorage.removeItem("forgot_pwd_state");
    sessionStorage.removeItem("forgot_pwd_step2");
    setOtp("");
    clearError();
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", window.location.pathname);
    }
    setStep(1);
  };

  const handleResendOtp = async () => {
    if (isBlocked) return;
    setIsLoading(true);
    clearError();
    try {
      const res = await fetch("/api/auth/forgot-password/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      });

      const data = await res.json().catch(() => null);

      if (res.status === 429) {
        handleRateLimitError(res, data);
        return;
      }

      if (!res.ok) throw new Error(data?.message || "Failed to resend OTP");

      toast.success("A new OTP has been sent to your email!");
      if (data.resetOtpExpiresAt) {
        setResetOtpExpiresAt(data.resetOtpExpiresAt);
        sessionStorage.setItem(
          "forgot_pwd_state",
          JSON.stringify({
            step: 2,
            identifier,
            userId,
            maskedEmail,
            resetOtpExpiresAt: data.resetOtpExpiresAt,
          })
        );
      }
      setOtp("");
    } catch (err: any) {
      const msg = err.message || "Failed to resend OTP";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e && typeof e.preventDefault === "function") {
      e.preventDefault();
    }
    if (isBlocked) return;
    setIsLoading(true);
    clearError();

    try {
      const res = await fetch("/api/auth/forgot-password/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim() }),
      });

      const data = await res.json().catch(() => null);

      if (res.status === 429) {
        handleRateLimitError(res, data);
        return;
      }

      if (!res.ok) throw new Error(data?.message || "Failed to send OTP");

      if (!data?.userId) {
        throw new Error(data?.message || "User ID or Email not found");
      }

      const expiry = data.resetOtpExpiresAt || data.expiresAt || null;

      setUserId(data.userId);
      setMaskedEmail(data.emailMasked);
      if (data.resetOtpExpiresAt) {
        setResetOtpExpiresAt(data.resetOtpExpiresAt);
      } else if (data.expiresAt) {
        setResetOtpExpiresAt(data.expiresAt);
      }

      sessionStorage.setItem(
        "forgot_pwd_state",
        JSON.stringify({
          step: 2,
          identifier: identifier.trim(),
          userId: data.userId,
          maskedEmail: data.emailMasked,
          resetOtpExpiresAt: expiry,
        })
      );

      toast.success("OTP sent to your email!");
      if (typeof window !== "undefined") {
        window.history.pushState(null, "", "#step-2");
      }
      setStep(2);
    } catch (err: any) {
      const msg = err.message || "Failed to send OTP";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e && typeof e.preventDefault === "function") {
      e.preventDefault();
    }
    if (isBlocked) return;
    setIsLoading(true);
    clearError();

    try {
      const res = await fetch("/api/auth/forgot-password/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, otp: otp.trim() }),
      });

      const data = await res.json().catch(() => null);

      if (res.status === 429) {
        handleRateLimitError(res, data);
        return;
      }

      if (!res.ok) throw new Error(data?.message || "Invalid OTP");

      const updatedExpiry = data.expiresAt || resetOtpExpiresAt;

      // Save the extended expiry time returned from verify-otp
      if (data.expiresAt) {
        setResetOtpExpiresAt(data.expiresAt);
      }

      // Save complete session for Step 3
      sessionStorage.setItem(
        "forgot_pwd_state",
        JSON.stringify({
          step: 3,
          identifier,
          userId,
          maskedEmail,
          otp: otp.trim(),
          resetOtpExpiresAt: updatedExpiry,
        })
      );
      sessionStorage.removeItem("forgot_pwd_step2");

      toast.success("OTP Verified!");
      if (typeof window !== "undefined") {
        window.history.pushState(null, "", "#step-3");
      }
      setStep(3);
    } catch (err: any) {
      const msg = err.message || "Invalid OTP";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-8 flex flex-col items-center">
      {/* Top Heading */}
      <div className="w-full text-center mb-8">
        <h1
          className="text-2xl sm:text-3xl font-semibold tracking-tight"
          style={{ color: "var(--text-primary)" }}
        >
          Forgot Password
        </h1>

        {step === 2 && (
          <p
            className="text-[10px] sm:text-[12px] mt-4"
            style={{ color: "var(--text-primary)", opacity: 0.65 }}
          >
            OTP sent to <strong className="font-semibold">{maskedEmail}</strong>.
          </p>
        )}
      </div>

      {/* Dynamic Rate Limit Block Banner */}
      <AuthRateLimitBanner
        isBlocked={isBlocked}
        countdown={countdown}
        formatCountdown={formatCountdown}
      />

      {/* Simple Text Error (No Card, No Background for form validation / wrong input) */}
      {!isBlocked && errorMessage && (
        <p className="w-full max-w-sm mb-3 text-xs text-center font-semibold text-red-500">
          {errorMessage}
        </p>
      )}

      {/* STEP 1: Send OTP */}
      {step === 1 && (
        <StepSendOtp
          identifier={identifier}
          setIdentifier={setIdentifier}
          isLoading={isLoading}
          onSubmit={handleSendOtp}
          clearError={clearError}
          onBackToLogin={handleBackToLogin}
          onGoToClub={handleGoToClub}
          isBlocked={isBlocked}
          countdown={countdown}
          formatCountdown={formatCountdown}
        />
      )}

      {/* STEP 2: Verify OTP */}
      {step === 2 && (
        <StepVerifyOtp
          otp={otp}
          setOtp={setOtp}
          timer={timer}
          canResend={canResend}
          isLoading={isLoading}
          onSubmit={handleVerifyOtp}
          onResendOtp={handleResendOtp}
          onBackToStep1={handleBackToStep1}
          clearError={clearError}
          isBlocked={isBlocked}
          countdown={countdown}
          formatCountdown={formatCountdown}
        />
      )}

      {/* STEP 3: Reset Password */}
      {step === 3 && (
        <StepResetPassword
          email={maskedEmail || identifier}
          expiresAt={resetOtpExpiresAt}
          userId={userId}
          otp={otp}
          isBlocked={isBlocked}
          countdown={countdown}
          formatCountdown={formatCountdown}
          handleRateLimitError={handleRateLimitError}
          onSuccess={() => {
            sessionStorage.removeItem("forgot_pwd_state");
            sessionStorage.removeItem("forgot_pwd_step2");
            if (typeof window !== "undefined") {
              window.history.replaceState(null, "", window.location.pathname);
            }
            setTimeout(() => {
              router.push("/login");
            }, 1500);
          }}
        />
      )}
    </div>
  );
}
