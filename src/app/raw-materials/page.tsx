import { Suspense } from "react";
import type { Metadata } from "next";
import { PackageSearch } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ListingExplorer } from "@/components/features/listing-explorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Raw Material Suppliers (Where to Buy)",
  description:
    "Source bulk raw materials from global mills, factories, wholesalers, and verified suppliers with full contact details.",
};

export default function RawMaterialsPage() {
  return (
    <div>
      <section className="border-b border-[var(--color-border)] bg-gradient-to-b from-emerald-50/70 to-white py-10">
        <div className="app-container">
          <Badge variant="buy" className="mb-3">
            <PackageSearch className="h-3.5 w-3.5" />
            Where to Buy
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--color-ink)]">
            Raw Material Suppliers
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-[var(--color-ink-muted)]">
            Find where to buy raw products and industrial inputs worldwide —
            complete with supplier company name, pricing, currency, MOQ, and
            lead times.
          </p>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="app-container py-12 text-sm text-[var(--color-ink-muted)]">
            Loading raw material suppliers...
          </div>
        }
      >
        <ListingExplorer mode="raw-materials" />
      </Suspense>
    </div>
  );
}

