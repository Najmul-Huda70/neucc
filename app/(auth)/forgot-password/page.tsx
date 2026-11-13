import {
  Spinner,
} from "@/components/ui";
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
            <Spinner size="lg" variant="primary" className="mb-2" />
            <p className="text-xs text-(--text-secondary)">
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
