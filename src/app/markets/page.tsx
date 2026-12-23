import { Suspense } from "react";
import type { Metadata } from "next";
import { Store } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ListingExplorer } from "@/components/features/listing-explorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Find Markets (Where to Sell)",
  description:
    "Discover global buyers, wholesalers, distributors, retailers, and active buy requirements for your finished products.",
};

export default function MarketsPage() {
  return (
    <div>
      <section className="border-b border-[var(--color-border)] bg-gradient-to-b from-violet-50/70 to-white py-10">
        <div className="app-container">
          <Badge variant="sell" className="mb-3">
            <Store className="h-3.5 w-3.5" />
            Where to Sell
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--color-ink)]">
            Find Markets &amp; Buyers
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-[var(--color-ink-muted)]">
            Browse real buying demands and product markets across all industries
            worldwide. Filter by country, category, currency, price range, and
            minimum order quantity.
          </p>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="app-container py-12 text-sm text-[var(--color-ink-muted)]">
            Loading market explorer...
          </div>
        }
      >
        <ListingExplorer mode="markets" />
      </Suspense>
    </div>
  );
}

