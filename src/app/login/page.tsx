import { Suspense } from "react";
import type { Metadata } from "next";
import { appConfig } from "@/lib/env";
import { AuthForm } from "@/components/features/auth-form";

export const metadata: Metadata = {
  title: "Log in",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="app-container py-16 text-center text-sm text-[var(--color-ink-muted)]">
          Loading sign-in form...
        </div>
      }
    >
      <AuthForm mode="login" appName={appConfig.name} />
    </Suspense>
  );
}

