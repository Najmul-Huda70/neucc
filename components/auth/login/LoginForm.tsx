"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Eye, EyeOff } from "lucide-react";
import { loginSchema, LoginInput } from "@/lib/validationSchema";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // View & Security States
  const [requiresPasswordChange, setRequiresPasswordChange] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [countdown, setCountdown] = useState<number | null>(null);

  const processedError = useRef<string | null>(null);

  // React Hook Form Setup
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      userId: "",
      password: "",
      newPassword: "",
      confirmPassword: "",
      rememberMe: false,
    },
    mode: "onTouched",
  });

  // Watch fields for live checklist update
  const watchedNewPassword = watch("newPassword") || "";
  const hasMinLength = watchedNewPassword.length >= 8;
  const hasUpperCase = /[A-Z]/.test(watchedNewPassword);
  const hasLowerCase = /[a-z]/.test(watchedNewPassword);
  const hasNumber = /[0-9]/.test(watchedNewPassword);
  const hasSpecialChar = /[^A-Za-z0-9]/.test(watchedNewPassword);

  // Live Countdown Timer (1s Interval)
  useEffect(() => {
    if (countdown === null || countdown <= 0) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(timer);
          setErrorMessage("");
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown]);

  const formatCountdown = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  };

  const isFormBlocked = countdown !== null && countdown > 0;

  // Form Submission Handler
  const onSubmit = async (values: LoginInput) => {
    if (isFormBlocked) return;
    setErrorMessage("");

    try {
      const payload: Record<string, any> = {
        userId: values.userId.trim(),
        password: values.password.trim(),
        rememberMe: values.rememberMe,
      };

      if (requiresPasswordChange) {
        payload.newPassword = values.newPassword?.trim();
        payload.confirmPassword = values.confirmPassword?.trim();
      }

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      // 429 Too Many Requests Handling
      if (response.status === 429) {
        const retryAfterHeader = response.headers.get("Retry-After");
        const retrySeconds = retryAfterHeader ? parseInt(retryAfterHeader, 10) : 300;
        setCountdown(retrySeconds);
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invalid User ID or password");
      }

      if (data.requirePasswordChange) {
        setRequiresPasswordChange(true);
        toast.success(data.message || "Please set your new password.");
        return;
      }

      toast.success("Login successful!");
      router.refresh();
      router.push("/dashboard");
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.";
      setErrorMessage(message);
    }
  };

  // OAuth Error Handler
  useEffect(() => {
    const error = searchParams.get("error");
    if (!error) return;
    if (processedError.current === error) return;
    processedError.current = error;

    switch (error) {
      case "user_not_found":
        toast.error("Account not found. Only registered members can sign in.", { id: "google-user-not-found" });
        break;
      case "account_deactivated":
        toast.error("Your account is currently inactive or DEACTIVATED.", { id: "google-account-deactivated" });
        break;
      case "google_auth_failed":
        toast.error("Google authentication failed. Please try again.", { id: "google-auth-failed" });
        break;
      default:
        toast.error("Something went wrong. Please try again.", { id: "google-login-error" });
    }
    router.replace("/login");
  }, [searchParams, router]);

  const handleGoogleLogin = () => {
    const rootUrl = "https://accounts.google.com/o/oauth2/v2/auth";
    const options = {
      redirect_uri: `${window.location.origin}/api/auth/callback/google`,
      client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
      access_type: "offline",
      response_type: "code",
      prompt: "consent",
      scope: [
        "https://www.googleapis.com/auth/userinfo.profile",
        "https://www.googleapis.com/auth/userinfo.email",
      ].join(" "),
    };
    const qs = new URLSearchParams(options).toString();
    window.location.href = `${rootUrl}?${qs}`;
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-8 flex flex-col items-center">
      {/* Top Heading */}
      <div className="w-full text-center mb-10">
        <h1
          className="text-2xl sm:text-3xl font-semibold tracking-tight"
          style={{ color: "var(--text-primary)" }}
        >
          {requiresPasswordChange ? "First Time Login?" : "Login"}
        </h1>
        {requiresPasswordChange && (
          <p
            className="text-xs sm:text-sm font-medium mt-2"
            style={{ color: "var(--text-primary)", opacity: 0.75 }}
          >
            Change your Password
          </p>
        )}
      </div>

      {/* Dynamic Error & Live Countdown Display */}
      {isFormBlocked ? (
        <div
          className="w-full max-w-sm mb-6 p-3 rounded-sm text-sm text-center font-semibold bg-red-500/10 border border-red-500/20"
          style={{ color: "var(--text-important)" }}
        >
          Too many login attempts. Please try again after{" "}
          <span className="font-mono tracking-wider">{formatCountdown(countdown)}</span> minute(s).
        </div>
      ) : errorMessage ? (
        <div
          className="w-full max-w-sm mb-6 p-3 rounded-sm text-sm text-center font-semibold bg-red-500/10 border border-red-500/20"
          style={{ color: "var(--text-important)" }}
        >
          {errorMessage}
        </div>
      ) : null}

      {/* VIEW 1: Normal Login */}
      {!requiresPasswordChange ? (
        <div className="w-full grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-8 md:gap-10">
          {/* Left Column: Google Login */}
          <div className="w-full flex justify-center md:justify-end">
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isFormBlocked}
              className="w-full max-w-[320px] flex items-center justify-center gap-2.5 py-3 px-5 rounded-sm border font-semibold text-sm cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: "var(--badge-bg)",
                color: "var(--badge-text)",
                borderColor: "var(--badge-bg)",
              }}
            >
              <svg width="17" height="17" viewBox="0 0 48 48">
                <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.9 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l6-6C34.6 5.1 29.6 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21 21 21-9.4 21-21c0-1.4-.1-2.7-.4-3.5z" />
                <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.9 18.9 13 24 13c3.1 0 5.8 1.1 8 3l6-6C34.6 6.1 29.6 4 24 4 16 4 9.1 8.4 6.3 14.7z" />
                <path fill="#4CAF50" d="M24 44c5.5 0 10.4-1.9 14.1-5.1l-6.5-5.5C29.6 35 26.9 36 24 36c-5.3 0-9.7-3.1-11.3-7.6l-6.5 5C9 39.6 15.9 44 24 44z" />
                <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.2 5.8l6.5 5.5C41.5 36 44 30.6 44 24c0-1.4-.1-2.7-.4-3.5z" />
              </svg>
              Continue with Google
            </button>
          </div>

          {/* Center Vertical Divider */}
          <div className="flex md:flex-col items-center justify-center gap-2.5 h-full">
            <span
              className="flex-1 h-px w-full md:w-px md:h-24"
              style={{ backgroundColor: "var(--btn-secondary-border)" }}
            />
            <span
              className="text-[10px] font-bold tracking-widest uppercase md:[writing-mode:vertical-rl]"
              style={{ color: "var(--text-primary)", opacity: 0.45 }}
            >
              OR
            </span>
            <span
              className="flex-1 h-px w-full md:w-px md:h-24"
              style={{ backgroundColor: "var(--btn-secondary-border)" }}
            />
          </div>

          {/* Right Column: Login Form */}
          <div className="w-full flex flex-col items-center md:items-start">
            <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-[320px] space-y-4">
              <div>
                <label
                  htmlFor="userId"
                  className="block text-xs font-semibold mb-1.5"
                  style={{ color: "var(--text-primary)" }}
                >
                  User ID
                </label>
                <input
                  id="userId"
                  type="text"
                  disabled={isFormBlocked}
                  {...register("userId")}
                  placeholder="Enter your user ID"
                  className="w-full py-2.5 px-3.5 rounded-sm border text-sm font-medium outline-none transition-all focus:ring-2 focus:ring-teal-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: "var(--stat-card-bg)",
                    color: "var(--text-primary)",
                    borderColor: errors.userId ? "rgb(239 68 68)" : "var(--btn-secondary-border)",
                  }}
                />
                {errors.userId && (
                  <p className="text-[11px] font-medium text-red-500 mt-1">
                    {errors.userId.message}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between gap-3 mb-1.5">
                  <label
                    htmlFor="password"
                    className="text-xs font-semibold shrink-0"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Password
                  </label>
                  <Link
                    href={isFormBlocked ? "#" : "/forgot-password"}
                    tabIndex={isFormBlocked ? -1 : 0}
                    aria-disabled={isFormBlocked}
                    onClick={(e) => {
                      if (isFormBlocked) e.preventDefault();
                    }}
                    className={`text-xs font-semibold shrink-0 ${
                      isFormBlocked
                        ? "opacity-50 pointer-events-none cursor-not-allowed"
                        : "hover:underline cursor-pointer"
                    }`}
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    disabled={isFormBlocked}
                    {...register("password")}
                    placeholder="Enter your password"
                    className="w-full py-2.5 pl-3.5 pr-10 rounded-sm border text-sm font-medium outline-none transition-all focus:ring-2 focus:ring-teal-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      backgroundColor: "var(--stat-card-bg)",
                      color: "var(--text-primary)",
                      borderColor: errors.password ? "rgb(239 68 68)" : "var(--btn-secondary-border)",
                    }}
                  />
                  <button
                    type="button"
                    disabled={isFormBlocked}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold opacity-70 hover:opacity-100 transition-opacity cursor-pointer disabled:opacity-40"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-[11px] font-medium text-red-500 mt-1">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <label className="flex items-center gap-2 cursor-pointer select-none pt-0.5">
                <input
                  type="checkbox"
                  disabled={isFormBlocked}
                  {...register("rememberMe")}
                  className="w-4 h-4 rounded cursor-pointer accent-teal-600 focus:ring-2 focus:ring-teal-500/50 disabled:cursor-not-allowed"
                />
                <span className="text-xs sm:text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                  Remember me for a month
                </span>
              </label>

              <button
                type="submit"
                disabled={isSubmitting || isFormBlocked}
                className="w-full py-3 rounded-sm font-semibold text-sm tracking-wide transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm"
                style={{
                  backgroundColor: "var(--btn-primary-bg)",
                  color: "var(--btn-primary-text)",
                }}
              >
                {isSubmitting ? "Signing in..." : isFormBlocked ? `Wait ${formatCountdown(countdown)}` : "Log in"}
              </button>
            </form>
          </div>

          {/* Go to Computer Club link */}
          <div className="w-full max-w-[320px] mt-4 text-center">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold hover:underline"
              style={{ color: "var(--text-secondary)" }}
            >
              ← Go to Computer Club
            </a>
          </div>
        </div>
      ) : (
        /* VIEW 2: First Time Login - Password Change */
        <div className="w-full grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-8 md:gap-10">
          {/* Left Column: Password Checklist */}
          <div className="w-full flex justify-center md:justify-end">
            <div className="w-full max-w-[320px] space-y-1.5 text-xs sm:text-sm">
              <p className="font-semibold text-sm sm:text-base mb-2" style={{ color: "var(--text-primary)" }}>
                Password must contain:
              </p>
              <p className={hasMinLength ? "text-green-600 font-medium" : "text-gray-400"}>
                ✓ Minimum 8 digits/characters
              </p>
              <p className={hasUpperCase ? "text-green-600 font-medium" : "text-gray-400"}>
                ✓ At least one capital letter (A-Z)
              </p>
              <p className={hasLowerCase ? "text-green-600 font-medium" : "text-gray-400"}>
                ✓ At least one small letter (a-z)
              </p>
              <p className={hasNumber ? "text-green-600 font-medium" : "text-gray-400"}>
                ✓ At least one number (0-9)
              </p>
              <p className={hasSpecialChar ? "text-green-600 font-medium" : "text-gray-400"}>
                ✓ At least one special character (e.g. @, #, $, !)
              </p>
            </div>
          </div>

          {/* Center Solid Divider Line */}
          <div className="flex md:flex-col items-center justify-center h-full">
            <span
              className="w-full h-px md:w-px md:h-32"
              style={{ backgroundColor: "var(--btn-secondary-border)" }}
            />
          </div>

          {/* Right Column: New Password Form */}
          <div className="w-full flex justify-center md:justify-start">
            <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-[320px] space-y-4">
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
                    disabled={isFormBlocked}
                    {...register("newPassword")}
                    placeholder="Enter strong new password"
                    className="w-full py-2.5 pl-3.5 pr-10 rounded-sm border text-sm font-medium outline-none transition-all focus:ring-2 focus:ring-teal-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      backgroundColor: "var(--stat-card-bg)",
                      color: "var(--text-primary)",
                      borderColor: errors.newPassword ? "rgb(239 68 68)" : "var(--btn-secondary-border)",
                    }}
                  />
                  <button
                    type="button"
                    disabled={isFormBlocked}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold opacity-70 hover:opacity-100 transition-opacity cursor-pointer disabled:opacity-40"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.newPassword && (
                  <p className="text-[11px] font-medium text-red-500 mt-1">
                    {errors.newPassword.message}
                  </p>
                )}
              </div>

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
                    disabled={isFormBlocked}
                    {...register("confirmPassword")}
                    placeholder="Re-enter new password"
                    className="w-full py-2.5 pl-3.5 pr-10 rounded-sm border text-sm font-medium outline-none transition-all focus:ring-2 focus:ring-teal-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{
                      backgroundColor: "var(--stat-card-bg)",
                      color: "var(--text-primary)",
                      borderColor: errors.confirmPassword ? "rgb(239 68 68)" : "var(--btn-secondary-border)",
                    }}
                  />
                  <button
                    type="button"
                    disabled={isFormBlocked}
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold opacity-70 hover:opacity-100 transition-opacity cursor-pointer disabled:opacity-40"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-[11px] font-medium text-red-500 mt-1">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting || isFormBlocked}
                className="w-full py-3 rounded-sm font-semibold text-sm tracking-wide transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm"
                style={{
                  backgroundColor: "var(--btn-primary-bg)",
                  color: "var(--btn-primary-text)",
                }}
              >
                {isSubmitting ? "Updating Password..." : isFormBlocked ? `Wait ${formatCountdown(countdown)}` : "Reset Password"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}