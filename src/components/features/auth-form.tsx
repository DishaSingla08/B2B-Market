"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Globe2, LogIn, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface AuthFormProps {
  mode: "login" | "register";
  appName: string;
}

function safeNextPath(raw: string | null): string {
  if (!raw) return "/dashboard";
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return "/dashboard";
}

export function AuthForm({ mode, appName }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isRegister = mode === "register";
  const nextPath = safeNextPath(searchParams.get("next"));

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (isRegister && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
      const payload = isRegister
        ? { name, email, password }
        : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        const detailMsg = Array.isArray(data?.details)
          ? data.details.map((d: { message: string }) => d.message).join(". ")
          : null;
        throw new Error(detailMsg || data?.error || "Authentication failed");
      }

      router.push(nextPath);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="app-container flex min-h-[calc(100vh-12rem)] items-center justify-center py-12">
      <Card className="w-full max-w-md p-7 shadow-sm">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-brand)] text-white">
            <Globe2 className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink)]">
            {isRegister ? "Create your account" : "Sign in"}
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
            {isRegister
              ? `Join ${appName} to list your business, post requirements, and message global partners.`
              : `Welcome back to ${appName}.`}
          </p>
        </div>

        {error ? (
          <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {isRegister ? (
            <div>
              <label htmlFor="auth-name" className="app-label">
                Full Name *
              </label>
              <input
                id="auth-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="app-input"
              />
            </div>
          ) : null}

          <div>
            <label htmlFor="auth-email" className="app-label">
              Email Address *
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="app-input"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="app-label">
              Password *
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={isRegister ? 8 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                isRegister ? "At least 8 characters" : "Enter your password"
              }
              className="app-input"
            />
          </div>

          {isRegister ? (
            <div>
              <label htmlFor="auth-confirm" className="app-label">
                Confirm Password *
              </label>
              <input
                id="auth-confirm"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="app-input"
              />
            </div>
          ) : null}

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            disabled={submitting}
          >
            {isRegister ? (
              <UserPlus className="h-4 w-4" />
            ) : (
              <LogIn className="h-4 w-4" />
            )}
            {submitting
              ? isRegister
                ? "Creating account..."
                : "Signing in..."
              : isRegister
              ? "Create Account"
              : "Log in"}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-[var(--color-ink-muted)]">
          {isRegister ? (
            <>
              Already have an account?{" "}
              <Link
                href={`/login?next=${encodeURIComponent(nextPath)}`}
                className="font-medium text-[var(--color-brand)] hover:underline"
              >
                Log in
              </Link>
            </>
          ) : (
            <>
              New to {appName}?{" "}
              <Link
                href={`/register?next=${encodeURIComponent(nextPath)}`}
                className="font-medium text-[var(--color-brand)] hover:underline"
              >
                Create an account
              </Link>
            </>
          )}
        </p>
      </Card>
    </div>
  );
}

