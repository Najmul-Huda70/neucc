"use client";

import { useRouter } from "next/navigation";

export default function ForgotPasswordNavigation() {
  const router = useRouter();
  // TODO: Add custom tracking or logging analytics here if needed

  return (
    <div className="w-full mt-4 flex flex-col text-xs font-semibold">
      <button
        type="button"
        onClick={() => router.push("/login")}
        className="text-left hover:underline cursor-pointer transition-opacity opacity-80 hover:opacity-100 mb-1"
        style={{ color: "var(--text-secondary)" }}
      >
        ← Back to Login
      </button>

      <button
        type="button"
        onClick={() => router.push("/")}
        className="text-left hover:underline cursor-pointer transition-opacity opacity-80 hover:opacity-100"
        style={{ color: "var(--text-secondary)" }}
      >
        ← Go to Computer Club
      </button>
    </div>
  );
}