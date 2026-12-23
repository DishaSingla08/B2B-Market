import { Suspense } from "react";
import type { Metadata } from "next";
import { Building2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { BusinessExplorer } from "@/components/features/business-explorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Businesses & Shops Directory",
  description:
    "Search global companies, shops, manufacturers, wholesalers, distributors, exporters, and buyers with complete profile details.",
};

export default function DirectoryPage() {
  return (
    <div>
      <section className="border-b border-[var(--color-border)] bg-gradient-to-b from-blue-50/70 to-white py-10">
        <div className="app-container">
          <Badge variant="brand" className="mb-3">
            <Building2 className="h-3.5 w-3.5" />
            Global Directory
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--color-ink)]">
            Shops &amp; Companies Directory
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-[var(--color-ink-muted)]">
            Explore registered businesses worldwide and view their full address,
            phone, email, website, products sold, and raw materials supplied.
          </p>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="app-container py-12 text-sm text-[var(--color-ink-muted)]">
            Loading business directory...
          </div>
        }
      >
        <BusinessExplorer />
      </Suspense>
    </div>
  );
}

