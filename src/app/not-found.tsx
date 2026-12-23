import Link from "next/link";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="app-container flex min-h-[60vh] items-center justify-center py-16">
      <Card className="max-w-md w-full p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-[var(--color-ink-muted)]">
          <SearchX className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold text-[var(--color-ink)]">
          Page Not Found
        </h1>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          The shop, listing, or page you requested could not be found or may
          have been removed.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Link href="/">
            <Button variant="primary" size="sm">
              Go Home
            </Button>
          </Link>
          <Link href="/directory">
            <Button variant="outline" size="sm">
              Browse Directory
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}

