"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  return (
    <div className="app-container flex min-h-[60vh] items-center justify-center py-16">
      <Card className="max-w-md w-full p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-[var(--color-danger)]">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold text-[var(--color-ink)]">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          An unexpected error occurred while loading this page. Please try
          again.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Button variant="primary" size="sm" onClick={() => reset()}>
            Try Again
          </Button>
          <Link href="/">
            <Button variant="outline" size="sm">
              Go Home
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}

