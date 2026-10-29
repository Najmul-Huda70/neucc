import { Suspense } from "react";
import LoginForm from "@/components/auth/login/LoginForm";

export default function LoginPage() {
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
        <LoginForm />
      </Suspense>
    </main>
  );
}