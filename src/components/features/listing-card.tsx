import Link from "next/link";
import { BadgeCheck, MapPin, Building2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatPriceRange, getListingTypeMeta } from "@/lib/format";
import type { ListingType } from "@/types";

export interface ListingCardData {
  id: string;
  title: string;
  description: string;
  type: ListingType;
  unit: string;
  minPrice: number | null;
  maxPrice: number | null;
  moq: number | null;
  leadTime: string | null;
  category: { id: string; name: string; slug: string };
  currency: { id: string; code: string; symbol: string };
  business: {
    id: string;
    name: string;
    slug: string;
    city: string;
    country: string;
    isVerified: boolean;
  };
}

export function ListingCard({ listing }: { listing: ListingCardData }) {
  const meta = getListingTypeMeta(listing.type);
  const priceLabel = formatPriceRange(
    listing.minPrice,
    listing.maxPrice,
    listing.currency.symbol,
    listing.currency.code,
    listing.unit
  );

  return (
    <Card className="flex h-full flex-col p-5 transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <Badge variant={meta.variant}>{meta.shortLabel}</Badge>
        <span className="truncate text-xs font-medium text-[var(--color-ink-muted)]">
          {listing.category.name}
        </span>
      </div>

      <Link href={`/listings/${listing.id}`} className="mt-3 block group">
        <h3 className="line-clamp-2 text-base font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-brand)] transition-colors">
          {listing.title}
        </h3>
      </Link>

      <p className="mt-1.5 line-clamp-2 text-sm text-[var(--color-ink-muted)] flex-1">
        {listing.description}
      </p>

      <div className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-sm">
        <p className="font-semibold text-[var(--color-ink)]">{priceLabel}</p>
        <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
          {listing.moq != null
            ? `MOQ: ${listing.moq.toLocaleString("en-US")} ${listing.unit}`
            : "Flexible minimum order"}
          {listing.leadTime ? ` · Lead: ${listing.leadTime}` : ""}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3">
        <Link
          href={`/businesses/${listing.business.slug}`}
          className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-[var(--color-ink)] hover:text-[var(--color-brand)] transition-colors"
        >
          <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{listing.business.name}</span>
          {listing.business.isVerified ? (
            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[var(--color-verified)]" />
          ) : null}
        </Link>

        <span className="inline-flex shrink-0 items-center gap-1 text-xs text-[var(--color-ink-muted)]">
          <MapPin className="h-3 w-3 text-slate-400" />
          {listing.business.city}, {listing.business.country}
        </span>
      </div>
    </Card>
  );
}

