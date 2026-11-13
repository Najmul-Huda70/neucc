import {
  Spinner,
} from "@/components/ui";
import { Suspense } from "react";
import LoginForm from "@/components/auth/login/LoginForm";

export default function LoginPage() {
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
        <LoginForm />
      </Suspense>
    </main>
  );
}