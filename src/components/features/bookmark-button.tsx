"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BookmarkButtonProps {
  businessId?: string;
  listingId?: string;
  initialBookmarkId: string | null;
  isAuthenticated: boolean;
  label?: string;
}

export function BookmarkButton({
  businessId,
  listingId,
  initialBookmarkId,
  isAuthenticated,
  label,
}: BookmarkButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [bookmarkId, setBookmarkId] = useState<string | null>(initialBookmarkId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleToggle() {
    if (!isAuthenticated) {
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    setBusy(true);
    setError(null);
    try {
      if (bookmarkId) {
        const res = await fetch(`/api/bookmarks/${bookmarkId}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data?.error || "Could not remove bookmark");
        }
        setBookmarkId(null);
      } else {
        const res = await fetch("/api/bookmarks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            businessId ? { businessId } : { listingId }
          ),
        });
        if (res.status === 401) {
          router.push(`/login?next=${encodeURIComponent(pathname)}`);
          return;
        }
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || "Could not save bookmark");
        }
        setBookmarkId(data.bookmark.id);
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusy(false);
    }
  }

  const saved = Boolean(bookmarkId);

  return (
    <div className="inline-flex flex-col items-end">
      <Button
        type="button"
        variant={saved ? "secondary" : "outline"}
        size="sm"
        onClick={handleToggle}
        disabled={busy}
      >
        <Bookmark className={saved ? "h-4 w-4 fill-current" : "h-4 w-4"} />
        {busy
          ? "Saving..."
          : saved
          ? "Saved"
          : label || "Save"}
      </Button>
      {error ? (
        <span className="mt-1 text-xs text-[var(--color-danger)]">{error}</span>
      ) : null}
    </div>
  );
}

