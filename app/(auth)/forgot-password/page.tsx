import { Suspense } from "react";
import ForgotPasswordForm from "@/components/auth/forgot-password/ForgotPasswordForm";

export const metadata = {
  title: "Forgot Password | Computer Club Portal",
  description: "Reset your account password",
};

export default function ForgotPasswordPage() {
  return (
    <main className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <Suspense
        fallback={
          <div className="flex flex-col justify-center items-center">
            <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mb-2" />
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Loading...
            </p>
          </div>
        }
      >
        <ForgotPasswordForm />
      </Suspense>
    </main>
  );
}
