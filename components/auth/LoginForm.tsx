"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { ExternalLink, Eye, EyeOff } from "lucide-react";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");

  // New States for First-Time Password Change
  const [requiresPasswordChange, setRequiresPasswordChange] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const processedError = useRef<string | null>(null);

  const clearError = () => {
    if (errorMessage) {
      setErrorMessage("");
    }
  };

  // Password Requirement Validation Helper for UI checklist
  const hasMinLength = newPassword.length >= 8;
  const hasUpperCase = /[A-Z]/.test(newPassword);
  const hasLowerCase = /[a-z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const hasSpecialChar = /[^A-Za-z0-9]/.test(newPassword);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");

    try {
      const payload: Record<string, any> = {
        userId: userId.trim(),
        password: password.trim(),
        rememberMe,
      };

      if (requiresPasswordChange) {
        // Client-side quick check before hitting API
        if (!hasMinLength || !hasUpperCase || !hasLowerCase || !hasNumber || !hasSpecialChar) {
          throw new Error("Password must meet all the security requirements.");
        }
        if (newPassword !== confirmPassword) {
          throw new Error("New passwords do not match.");
        }

        payload.newPassword = newPassword.trim();
        payload.confirmPassword = confirmPassword.trim();
      }

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invalid User ID or password");
      }

      if (data.requirePasswordChange) {
        setRequiresPasswordChange(true);
        toast.success(data.message || "Please set your new password.");
        setIsLoading(false);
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
    } finally {
      setIsLoading(false);
    }
  };

  // Google login error handling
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
      scope: ["https://www.googleapis.com/auth/userinfo.profile", "https://www.googleapis.com/auth/userinfo.email"].join(" "),
    };
    const qs = new URLSearchParams(options).toString();
    window.location.href = `${rootUrl}?${qs}`;
  };

  return (
    <div className="p-8 sm:p-10 flex flex-col justify-center">
      <span
        className="text-xs font-bold tracking-wider uppercase mb-2"
        style={{ color: "var(--text-secondary)" }}
      >
        Member portal
      </span>
      <h1
        className="text-2xl sm:text-3xl font-bold tracking-tight mb-4"
        style={{ color: "var(--text-primary)" }}
      >
        {requiresPasswordChange ? "Create New Password" : "Log in to your profile"}
      </h1>

      {!requiresPasswordChange && (
        <>
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-2.5 py-3 rounded-sm border font-semibold text-sm cursor-pointer transition-opacity hover:opacity-90"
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

          <div className="flex items-center gap-3 my-6">
            <span className="flex-1 h-px" style={{ backgroundColor: "var(--btn-secondary-border)" }} />
            <span className="text-xs font-semibold" style={{ color: "var(--text-primary)", opacity: 0.5 }}>OR</span>
            <span className="flex-1 h-px" style={{ backgroundColor: "var(--btn-secondary-border)" }} />
          </div>
        </>
      )}

      {errorMessage && (
        <div
          className="mb-5 p-3 rounded-sm text-sm text-center font-semibold bg-red-500/10 border border-red-500/20 animate-shake"
          style={{ color: "var(--text-important)" }}
        >
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="userId" className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-primary)" }}>
            User ID
          </label>
          <input
            id="userId"
            type="text"
            required
            disabled={requiresPasswordChange}
            value={userId}
            onChange={(e) => {
              setUserId(e.target.value);
              clearError();
            }}
            placeholder="Enter your user ID"
            className="w-full py-3 px-4 rounded-sm border text-sm font-medium outline-none transition-all focus:ring-2 focus:ring-teal-500/50 disabled:opacity-60"
            style={{
              backgroundColor: "var(--stat-card-bg)",
              color: "var(--text-primary)",
              borderColor: "var(--btn-secondary-border)",
            }}
          />
        </div>

        {!requiresPasswordChange ? (
          <div>
            <div className="flex items-center justify-between gap-3 mb-1.5">
              <label htmlFor="password" className="text-xs font-semibold shrink-0" style={{ color: "var(--text-primary)" }}>
                Password
              </label>
              <a href="/forgot-password" className="text-xs font-semibold shrink-0 hover:underline" style={{ color: "var(--text-secondary)" }}>
                Forgot password?
              </a>
            </div>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearError();
                }}
                placeholder="Enter your password"
                className="w-full py-3 pl-4 pr-14 rounded-sm border text-sm font-medium outline-none transition-all focus:ring-2 focus:ring-teal-500/50"
                style={{
                  backgroundColor: "var(--stat-card-bg)",
                  color: "var(--text-primary)",
                  borderColor: "var(--btn-secondary-border)",
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold px-1 opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
                style={{ color: "var(--text-secondary)" }}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="p-3 mb-2 rounded-sm bg-teal-500/10 border border-teal-500/20 text-xs text-teal-600 font-medium">
              First-time login detected! Please create a secure new password.
            </div>

            {/* Password Requirement Checklist UI */}
            <div className="text-xs space-y-1 p-2 rounded-sm bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
              <p className="font-semibold mb-1" style={{ color: "var(--text-primary)" }}>Password must contain:</p>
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
                ✓ At least one extra/special character (e.g. @, #, $, !)
              </p>
            </div>

            <div>
              <label htmlFor="newPassword" className="block text-xs font-semibold mb-1.5 mt-3" style={{ color: "var(--text-primary)" }}>
                New Password
              </label>
              <input
                id="newPassword"
                type="password"
                required
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  clearError();
                }}
                placeholder="Enter strong new password"
                className="w-full py-3 px-4 rounded-sm border text-sm font-medium outline-none transition-all focus:ring-2 focus:ring-teal-500/50"
                style={{
                  backgroundColor: "var(--stat-card-bg)",
                  color: "var(--text-primary)",
                  borderColor: "var(--btn-secondary-border)",
                }}
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-primary)" }}>
                Confirm New Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  clearError();
                }}
                placeholder="Re-enter new password"
                className="w-full py-3 px-4 rounded-sm border text-sm font-medium outline-none transition-all focus:ring-2 focus:ring-teal-500/50"
                style={{
                  backgroundColor: "var(--stat-card-bg)",
                  color: "var(--text-primary)",
                  borderColor: "var(--btn-secondary-border)",
                }}
              />
            </div>
          </>
        )}

        {!requiresPasswordChange && (
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded cursor-pointer accent-teal-600 focus:ring-2 focus:ring-teal-500/50"
            />
            <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
              Remember me for a month
            </span>
          </label>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3.5 rounded-sm font-bold text-sm tracking-wide transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer shadow-md"
          style={{
            backgroundColor: "var(--btn-primary-bg)",
            color: "var(--btn-primary-text)",
          }}
        >
          {isLoading ? (
            <span className="inline-flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              {requiresPasswordChange ? "Updating Password..." : "Signing in..."}
            </span>
          ) : (
            requiresPasswordChange ? "Set New Password & Login" : "Log in"
          )}
        </button>
      </form>

      {!requiresPasswordChange && (
        <>
          <div
            className="mt-4 flex items-center justify-center flex-wrap gap-1 text-[10px] sm:text-[11px] font-medium text-center whitespace-nowrap"
            style={{ color: "var(--text-primary)", opacity: 0.55 }}
          >
            <span>Developed by</span>
            <a
              href="https://github.com/Najmul-Huda70"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-0.5 font-semibold hover:underline transition-colors"
              style={{ color: "var(--text-secondary)" }}
            >
              <span>Najmul</span>
              <ExternalLink
                size={10}
                className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
            <span className="mx-0.5 opacity-60">•</span>
            <span>Maintained by NEUCC</span>
          </div>
          <div
          className="flex md:hidden mt-2 pt-2 text-[10px] sm:text-[11px] border-t text-center sm:text-left"
          style={{
            color: "var(--text-primary)",
            opacity: 0.65,
            borderColor: "var(--btn-secondary-border)",
          }}
        >
          <span>
            © {new Date().getFullYear()} Computer Club, Dept. of CSE, Netrokona University. All rights reserved.
          </span>
        </div>
        </>
      )}
    </div>
  );
}