"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Star, Trash2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export interface ReviewItem {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  createdAt: string;
  author: {
    id: string;
    name: string;
  };
}

interface ReviewSectionProps {
  businessId: string;
  businessOwnerId: string;
  initialReviews: ReviewItem[];
  avgRating: number | null;
  currentUser: {
    id: string;
    name: string;
    role: string;
  } | null;
}

export function ReviewSection({
  businessId,
  businessOwnerId,
  initialReviews,
  avgRating,
  currentUser,
}: ReviewSectionProps) {
  const router = useRouter();
  const pathname = usePathname();
  const existingUserReview = currentUser
    ? initialReviews.find((r) => r.author.id === currentUser.id)
    : undefined;

  const [rating, setRating] = useState(existingUserReview?.rating ?? 5);
  const [title, setTitle] = useState(existingUserReview?.title ?? "");
  const [comment, setComment] = useState(existingUserReview?.comment ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const canReview = currentUser && currentUser.id !== businessOwnerId;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessId, rating, title: title || null, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Could not save review");
      }
      setNotice("Your review has been saved.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save review");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(reviewId: string) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/reviews/${reviewId}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Could not delete review");
      }
      setTitle("");
      setComment("");
      setRating(5);
      setNotice("Review removed.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete review");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="reviews" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[var(--color-ink)]">
            Reviews &amp; Ratings
          </h2>
          <p className="text-sm text-[var(--color-ink-muted)]">
            {avgRating != null
              ? `${avgRating.toFixed(1)} out of 5 based on ${initialReviews.length} ${
                  initialReviews.length === 1 ? "review" : "reviews"
                }`
              : "No reviews submitted yet."}
          </p>
        </div>
      </div>

      {canReview ? (
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-[var(--color-ink)]">
            {existingUserReview ? "Update your review" : "Write a review"}
          </h3>

          {error ? (
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          ) : null}
          {notice ? (
            <p className="mt-3 text-xs font-medium text-emerald-700">{notice}</p>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-3 space-y-3">
            <div>
              <span className="app-label">Rating</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 cursor-pointer"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`h-6 w-6 ${
                        star <= rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Headline (optional)"
              className="app-input"
            />
            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with this shop or company..."
              className="app-input resize-y"
            />
            <Button type="submit" size="sm" disabled={busy}>
              {busy
                ? "Saving..."
                : existingUserReview
                ? "Update Review"
                : "Post Review"}
            </Button>
          </form>
        </Card>
      ) : !currentUser ? (
        <p className="text-sm text-[var(--color-ink-muted)]">
          <Link
            href={`/login?next=${encodeURIComponent(pathname)}`}
            className="font-medium text-[var(--color-brand)] hover:underline"
          >
            Log in
          </Link>{" "}
          to leave a review for this business.
        </p>
      ) : null}

      {initialReviews.length > 0 ? (
        <div className="space-y-3">
          {initialReviews.map((review) => {
            const canDelete =
              currentUser &&
              (currentUser.id === review.author.id ||
                currentUser.role === "ADMIN");
            return (
              <Card key={review.id} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-4 w-4 ${
                            star <= review.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-200"
                          }`}
                        />
                      ))}
                      {review.title ? (
                        <span className="ml-2 text-sm font-semibold text-[var(--color-ink)]">
                          {review.title}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
                      By <strong className="text-[var(--color-ink)]">{review.author.name}</strong> ·{" "}
                      {new Date(review.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  {canDelete ? (
                    <button
                      type="button"
                      onClick={() => handleDelete(review.id)}
                      disabled={busy}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-[var(--color-danger)] cursor-pointer"
                      aria-label="Delete review"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>
                <p className="mt-2.5 text-sm text-[var(--color-ink)] whitespace-pre-line">
                  {review.comment}
                </p>
              </Card>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}

