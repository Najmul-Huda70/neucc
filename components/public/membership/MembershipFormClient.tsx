"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import { CheckCircle2 } from "lucide-react";
import {
  sendOtpSchema,
  verifyOtpSchema,
  membershipRegistrationSchema,
} from "@/lib/validationSchema";
import { useAuthRateLimit } from "@/lib/hooks/useAuthRateLimit";
import AuthRateLimitBanner from "@/components/auth/AuthRateLimitBanner";

export default function MembershipFormClient() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    email: "",
    otp: "",
    userId: "",
    name: "",
    session: "",
    website_hp: "",
  });

  // * Multi-step state: email -> otp -> details -> success
  const [step, setStep] = useState<"email" | "otp" | "details" | "success">("email");
  const [loading, setLoading] = useState(false);

  // * Step 2 OTP expiration states
  const [otpExpiresAt, setOtpExpiresAt] = useState<string | null>(null);
  const [otpTimer, setOtpTimer] = useState(0);

  // * Step 3 Registration window expiration states (5 minutes)
  const [step3ExpiresAt, setStep3ExpiresAt] = useState<string | null>(null);
  const [step3Timer, setStep3Timer] = useState(0);

  // * Single source of truth rate limiting hook
  const {
    isBlocked,
    countdown: rateLimitCountdown,
    formatCountdown,
    handleRateLimitError,
  } = useAuthRateLimit();

  // * Invalidate OTP on server and clear local session
  const expireOtp = useCallback(async (targetEmail?: string) => {
    const emailToExpire = (targetEmail || formData.email).trim().toLowerCase();
    sessionStorage.removeItem("membership_reg_state");
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", window.location.pathname);
    }
    setFormData((prev) => ({ ...prev, otp: "" }));
    setOtpExpiresAt(null);
    setOtpTimer(0);
    setStep3ExpiresAt(null);
    setStep3Timer(0);

    if (emailToExpire) {
      try {
        await fetch("/api/auth/membership/expire-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: emailToExpire }),
          keepalive: true,
        });
      } catch (err) {
        console.error("Failed to expire membership OTP on server:", err);
      }
    }
  }, [formData.email]);

  // * Handle countdown timer for Step 2 OTP
  useEffect(() => {
    if (step !== "otp" || !otpExpiresAt) return;

    const updateTimer = () => {
      const expTime = new Date(otpExpiresAt).getTime();
      const remainingSeconds = Math.max(0, Math.floor((expTime - Date.now()) / 1000));
      setOtpTimer(remainingSeconds);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [step, otpExpiresAt]);

  // * Handle countdown timer for Step 3 Registration window
  useEffect(() => {
    if (step !== "details" || !step3ExpiresAt) return;

    const updateTimer = () => {
      const expTime = new Date(step3ExpiresAt).getTime();
      const remainingSeconds = Math.max(0, Math.floor((expTime - Date.now()) / 1000));
      setStep3Timer(remainingSeconds);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [step, step3ExpiresAt]);

  // * Restore state from sessionStorage on hard page reload
  useEffect(() => {
    if (typeof window === "undefined") return;

    const currentHash = window.location.hash;
    const saved = sessionStorage.getItem("membership_reg_state");

    if (saved) {
      try {
        const data = JSON.parse(saved);

        // ? Invalidate and clear storage if OTP or session expired
        const isStep2Expired =
          (data.step === "otp" || currentHash === "#step2" || currentHash === "#step-2") &&
          Boolean(data.otpExpiresAt && new Date() > new Date(data.otpExpiresAt));

        const isStep3Expired =
          (data.step === "details" || currentHash === "#step3" || currentHash === "#step-3") &&
          Boolean(data.step3ExpiresAt && new Date() > new Date(data.step3ExpiresAt));

        if (isStep2Expired || isStep3Expired) {
          expireOtp(data.email);
          setStep("email");
          toast.error("Session expired. Please enter your email to start again.");
          return;
        }

        setFormData((prev) => ({
          ...prev,
          email: data.email || "",
          userId: data.userId || "",
          name: data.name || "",
          session: data.session || "",
        }));

        // ? Restore Step 3 details if session is active
        if (data.step === "details" || currentHash === "#step3" || currentHash === "#step-3") {
          setStep3ExpiresAt(data.step3ExpiresAt || null);
          window.history.replaceState(null, "", "#step3");
          setStep("details");
          return;
        }

        // ? Restore Step 2 OTP if code is active
        if (data.step === "otp" || currentHash === "#step2" || currentHash === "#step-2") {
          setOtpExpiresAt(data.otpExpiresAt || null);
          window.history.replaceState(null, "", "#step2");
          setStep("otp");
          return;
        }

        setStep("email");
      } catch {
        sessionStorage.removeItem("membership_reg_state");
        setStep("email");
      }
    } else {
      if (currentHash === "#step2" || currentHash === "#step3") {
        window.history.replaceState(null, "", window.location.pathname);
      }
      setStep("email");
    }

    // * Handle browser back and forward navigation
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === "#step3" || hash === "#step-3") {
        setStep("details");
      } else if (hash === "#step2" || hash === "#step-2") {
        setStep("otp");
      } else {
        setStep("email");
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, [expireOtp]);

  // * Handle API error response with rate limit checks
  const handleApiError = (
    res: Response,
    json: any,
    fallbackMessage: string
  ) => {
    if (handleRateLimitError(res, json)) {
      return;
    }

    const errorMsg = json?.error || json?.message || fallbackMessage;
    toast.error(errorMsg);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      const saved = sessionStorage.getItem("membership_reg_state");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          sessionStorage.setItem(
            "membership_reg_state",
            JSON.stringify({ ...parsed, [name]: value })
          );
        } catch {}
      }
      return updated;
    });
  };

  // * Step 1: Send Verification OTP to user email
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBlocked) {
      toast.error("Your IP is temporarily blocked due to repeated attempts.");
      return;
    }
    if (formData.website_hp) return;

    const validation = sendOtpSchema.safeParse({ email: formData.email });
    if (!validation.success) {
      toast.error(validation.error.issues[0].message);
      return;
    }

    try {
      setLoading(true);
      const res = await fetch("/api/auth/membership/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: validation.data.email }),
      });
      const json = await res.json().catch(() => null);

      if (res.ok && json?.success) {
        toast.success("OTP sent to your email!");
        const expiry = json.expiresAt || new Date(Date.now() + 5 * 60 * 1000).toISOString();
        setOtpExpiresAt(expiry);

        sessionStorage.setItem(
          "membership_reg_state",
          JSON.stringify({
            step: "otp",
            email: validation.data.email,
            otpExpiresAt: expiry,
          })
        );

        if (typeof window !== "undefined") {
          window.history.pushState(null, "", "#step2");
        }
        setStep("otp");
      } else {
        handleApiError(res, json, "Failed to send OTP");
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // * Step 2: Resend OTP and restart timer
  const handleResendOtp = async () => {
    if (isBlocked || loading) return;

    try {
      setLoading(true);
      const res = await fetch("/api/auth/membership/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.email }),
      });
      const json = await res.json().catch(() => null);

      if (res.ok && json?.success) {
        toast.success("A new OTP has been sent to your email!");
        const expiry = json.expiresAt || new Date(Date.now() + 5 * 60 * 1000).toISOString();
        setOtpExpiresAt(expiry);
        setFormData((prev) => ({ ...prev, otp: "" }));

        sessionStorage.setItem(
          "membership_reg_state",
          JSON.stringify({
            step: "otp",
            email: formData.email,
            otpExpiresAt: expiry,
          })
        );
      } else {
        handleApiError(res, json, "Failed to resend OTP");
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // * Step 2: Verify OTP code and start Step 3
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBlocked) {
      toast.error("Your IP is temporarily blocked due to repeated attempts.");
      return;
    }

    const validation = verifyOtpSchema.safeParse({
      email: formData.email,
      otp: formData.otp,
    });
    if (!validation.success) {
      toast.error(validation.error.issues[0].message);
      return;
    }

    try {
      setLoading(true);
      const res = await fetch("/api/auth/membership/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: validation.data.email,
          otp: validation.data.otp,
        }),
      });
      const json = await res.json().catch(() => null);

      if (res.ok && json?.success) {
        toast.success("Email verified successfully!");

        // * 5-minute registration window starts now
        const step3Expiry = json.expiresAt || new Date(Date.now() + 5 * 60 * 1000).toISOString();
        setStep3ExpiresAt(step3Expiry);

        sessionStorage.setItem(
          "membership_reg_state",
          JSON.stringify({
            step: "details",
            email: formData.email,
            step3ExpiresAt: step3Expiry,
            userId: formData.userId,
            name: formData.name,
            session: formData.session,
          })
        );

        if (typeof window !== "undefined") {
          window.history.pushState(null, "", "#step3");
        }
        setStep("details");
      } else {
        handleApiError(res, json, "Invalid or expired OTP");
      }
    } catch {
      toast.error("Verification failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  // * Step 3: Complete Membership Registration within 5 minutes
  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBlocked) {
      toast.error("Your IP is temporarily blocked due to repeated attempts.");
      return;
    }

    if (step3Timer === 0) {
      toast.error("Registration session expired. Please verify your email again.");
      await expireOtp();
      setStep("email");
      return;
    }

    const validation = membershipRegistrationSchema.safeParse({
      email: formData.email,
      userId: formData.userId,
      name: formData.name,
      session: formData.session,
    });
    if (!validation.success) {
      toast.error(validation.error.issues[0].message);
      return;
    }

    try {
      setLoading(true);
      const res = await fetch("/api/auth/membership", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validation.data),
      });

      const json = await res.json().catch(() => null);

      if (res.ok && json?.success) {
        toast.success("Registration request submitted successfully!");
        sessionStorage.removeItem("membership_reg_state");
        if (typeof window !== "undefined") {
          window.history.replaceState(null, "", window.location.pathname);
        }
        setStep("success");
      } else {
        if (res.status === 401) {
          // ! Expire session if server verification timed out
          toast.error(json?.error || "Session expired. Please verify your email again.");
          await expireOtp();
          setStep("email");
          return;
        }
        handleApiError(res, json, "Registration failed");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // * Change email in Step 3 and return to Step 1
  const handleChangeEmailFromStep3 = async () => {
    await expireOtp();
    setStep("email");
  };

  return (
    <div className="w-full min-h-[calc(100vh-120px)] flex flex-col items-center justify-center bg-(--bg-app) px-4 py-8 text-(--text-primary)">
      <Toaster position="bottom-right" reverseOrder={false} />

      {/* Main Membership Card */}
      <div className="w-full max-w-md rounded-sm bg-(--card-bg) border border-(--border-color) p-8 shadow-xl">
        {step !== "success" && (
          <>
            <h2 className="text-2xl font-bold text-center mb-2">Apply for Membership</h2>
            <p className="text-xs text-center text-(--text-secondary) mb-6">
              {step === "email" && "Step 1: Enter your email address to receive OTP"}
              {step === "otp" && (
                <span>
                  OTP sent to <strong className="font-semibold text-(--text-primary)">{formData.email}</strong>
                </span>
              )}
              {step === "details" && "Step 3: Fill in your personal details to complete registration"}
            </p>
          </>
        )}

        {/* Dynamic Rate Limit Warning & Countdown Banner */}
        {step !== "success" && (
          <AuthRateLimitBanner
            isBlocked={isBlocked}
            countdown={rateLimitCountdown}
            formatCountdown={formatCountdown}
            className="w-full mb-6"
          />
        )}

        {/* Hidden Honeypot Field */}
        <div className="hidden" aria-hidden="true">
          <input
            type="text"
            name="website_hp"
            tabIndex={-1}
            autoComplete="off"
            value={formData.website_hp}
            onChange={handleChange}
          />
        </div>

        {/* Step 1: Email Form */}
        {step === "email" && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1 text-(--text-secondary)">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                placeholder="student@neu.ac.bd"
                disabled={loading || isBlocked}
                value={formData.email}
                onChange={handleChange}
                className="w-full rounded-sm border border-(--border-color) bg-(--bg-app) px-3.5 py-2.5 text-sm text-(--text-primary) focus:outline-hidden focus:ring-2 focus:ring-(--btn-primary-bg) disabled:opacity-50 disabled:cursor-not-allowed"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading || isBlocked}
              className="w-full mt-2 py-3 px-4 rounded-sm bg-(--btn-primary-bg) text-(--btn-primary-text) font-semibold text-xs hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer shadow-md"
            >
              {isBlocked && rateLimitCountdown !== null
                ? `Wait ${formatCountdown(rateLimitCountdown)}`
                : loading
                ? "Sending OTP..."
                : "Send Verification OTP"}
            </button>
          </form>
        )}

        {/* Step 2: OTP Verification Form */}
        {step === "otp" && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <div className="flex items-center justify-between gap-3 mb-1.5">
                <label className="text-xs font-semibold text-(--text-secondary)">
                  Enter Verification OTP
                </label>
                <div className="text-xs font-medium">
                  {otpTimer > 0 ? (
                    <span className="text-(--text-secondary)">
                      Expires in: {Math.floor(otpTimer / 60)}:{(otpTimer % 60).toString().padStart(2, "0")}s
                    </span>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <span className="text-red-500 font-semibold">Expired!</span>
                      <button
                        type="button"
                        disabled={loading || isBlocked}
                        onClick={handleResendOtp}
                        className="font-semibold text-(--btn-primary-bg) hover:underline cursor-pointer disabled:opacity-40"
                      >
                        {loading ? "Sending..." : "Resend"}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <input
                type="text"
                name="otp"
                maxLength={6}
                placeholder="Enter 6-digit OTP"
                disabled={loading || otpTimer === 0 || isBlocked}
                value={formData.otp}
                onChange={handleChange}
                className="w-full rounded-sm border border-(--border-color) bg-(--bg-app) px-3.5 py-2.5 text-sm tracking-widest text-center font-bold text-(--text-primary) focus:outline-hidden focus:ring-2 focus:ring-(--btn-primary-bg) disabled:opacity-50 disabled:cursor-not-allowed"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading || otpTimer === 0 || isBlocked}
              className="w-full py-3 px-4 rounded-sm bg-(--btn-primary-bg) text-(--btn-primary-text) font-semibold text-xs hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer shadow-md"
            >
              {isBlocked && rateLimitCountdown !== null
                ? `Wait ${formatCountdown(rateLimitCountdown)}`
                : loading
                ? "Verifying..."
                : "Verify OTP Code"}
            </button>
          </form>
        )}

        {/* Step 3: Complete Registration Form */}
        {step === "details" && (
          <form onSubmit={handleFinalSubmit} className="space-y-4">
            {/* 5-minute live expiration countdown banner */}
            <div
              className="p-2.5 rounded-sm border text-center text-xs font-medium"
              style={{
                backgroundColor: step3Timer > 0 ? "rgba(40, 140, 131, 0.08)" : "rgba(239, 68, 68, 0.1)",
                borderColor: step3Timer > 0 ? "rgba(40, 140, 131, 0.25)" : "rgba(239, 68, 68, 0.3)",
              }}
            >
              {step3Timer > 0 ? (
                <span>
                  Registration window expires in:{" "}
                  <strong className="font-mono font-bold text-teal-600 dark:text-teal-400">
                    {Math.floor(step3Timer / 60)}:{(step3Timer % 60).toString().padStart(2, "0")}s
                  </strong>
                </span>
              ) : (
                <span className="text-red-500 font-bold">
                  Registration session expired! Please start over.
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1 text-(--text-secondary)">
                Email Address (Verified ✓)
              </label>
              <input
                type="email"
                value={formData.email}
                disabled
                className="w-full rounded-sm border border-(--border-color) bg-(--bg-app) px-3.5 py-2.5 text-sm opacity-60 cursor-not-allowed text-(--text-primary)"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1 text-(--text-secondary)">
                User ID / Student ID
              </label>
              <input
                type="text"
                name="userId"
                placeholder="e.g. 20221001"
                disabled={loading || step3Timer === 0 || isBlocked}
                value={formData.userId}
                onChange={handleChange}
                className="w-full rounded-sm border border-(--border-color) bg-(--bg-app) px-3.5 py-2.5 text-sm text-(--text-primary) focus:outline-hidden focus:ring-2 focus:ring-(--btn-primary-bg) disabled:opacity-50 disabled:cursor-not-allowed"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1 text-(--text-secondary)">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                disabled={loading || step3Timer === 0 || isBlocked}
                value={formData.name}
                onChange={handleChange}
                className="w-full rounded-sm border border-(--border-color) bg-(--bg-app) px-3.5 py-2.5 text-sm text-(--text-primary) focus:outline-hidden focus:ring-2 focus:ring-(--btn-primary-bg) disabled:opacity-50 disabled:cursor-not-allowed"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1 text-(--text-secondary)">
                Academic Session (Format: YYYY-YY)
              </label>
              <input
                type="text"
                name="session"
                placeholder="e.g. 2022-23"
                disabled={loading || step3Timer === 0 || isBlocked}
                value={formData.session}
                onChange={handleChange}
                className="w-full rounded-sm border border-(--border-color) bg-(--bg-app) px-3.5 py-2.5 text-sm text-(--text-primary) focus:outline-hidden focus:ring-2 focus:ring-(--btn-primary-bg) disabled:opacity-50 disabled:cursor-not-allowed"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading || step3Timer === 0 || isBlocked}
              className="w-full mt-2 py-3 px-4 rounded-sm bg-(--btn-primary-bg) text-(--btn-primary-text) font-semibold text-xs hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer shadow-md"
            >
              {isBlocked && rateLimitCountdown !== null
                ? `Wait ${formatCountdown(rateLimitCountdown)}`
                : loading
                ? "Submitting..."
                : "Submit Registration"}
            </button>

            {/* Change Email Address button inside Step 3 */}
            <div className="w-full pt-2 text-xs font-semibold">
              <button
                type="button"
                onClick={handleChangeEmailFromStep3}
                disabled={loading || isBlocked}
                className="hover:underline cursor-pointer transition-opacity opacity-80 hover:opacity-100 disabled:opacity-40"
                style={{ color: "var(--text-secondary)" }}
              >
                ← Change Email Address
              </button>
            </div>
          </form>
        )}

        {/* Step 4: Successfully Registered Card */}
        {step === "success" && (
          <div className="text-center py-2 space-y-5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20">
              <CheckCircle2 size={36} aria-hidden />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xl font-bold text-(--text-primary)">
                Application Submitted Successfully!
              </h3>
              <p className="text-xs text-(--text-secondary) leading-relaxed max-w-sm mx-auto">
                Thank you for applying. Your membership request has been submitted and is currently{" "}
                <strong className="text-amber-600 dark:text-amber-400 font-semibold">pending admin approval</strong>.
              </p>
            </div>

            {/* Application Summary Box */}
            <div className="text-left rounded-sm bg-(--bg-app) border border-(--border-color) p-4 space-y-2 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-(--border-color)">
                <span className="text-(--text-secondary)">Full Name:</span>
                <span className="font-semibold text-(--text-primary)">{formData.name}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-(--border-color)">
                <span className="text-(--text-secondary)">Student ID:</span>
                <span className="font-mono font-semibold text-(--text-primary)">{formData.userId}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-(--border-color)">
                <span className="text-(--text-secondary)">Email Address:</span>
                <span className="font-semibold text-(--text-primary)">{formData.email}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-(--border-color)">
                <span className="text-(--text-secondary)">Academic Session:</span>
                <span className="font-semibold text-(--text-primary)">{formData.session}</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-(--text-secondary)">Status:</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                  Pending Approval
                </span>
              </div>
            </div>

            <p className="text-[11px] text-(--text-secondary) leading-relaxed">
              We have sent a confirmation email to <strong>{formData.email}</strong>. Once an administrator approves your request, your login credentials will be emailed to you.
            </p>

            <button
              type="button"
              onClick={() => router.push("/")}
              className="w-full py-3 px-4 rounded-sm bg-(--btn-primary-bg) text-(--btn-primary-text) font-semibold text-xs hover:opacity-90 transition-all cursor-pointer shadow-md"
            >
              Go to Homepage
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
