import { Suspense } from "react";
import type { Metadata } from "next";
import { appConfig } from "@/lib/env";
import { AuthForm } from "@/components/features/auth-form";

export const metadata: Metadata = {
  title: "Create Account",
};

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="app-container py-16 text-center text-sm text-[var(--color-ink-muted)]">
          Loading registration form...
        </div>
      }
    >
      <AuthForm mode="register" appName={appConfig.name} />
    </Suspense>
  );
}

