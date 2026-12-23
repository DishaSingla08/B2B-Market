import Link from "next/link";
import { BadgeCheck, MapPin, Star, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getInitials } from "@/lib/format";

export interface BusinessCardData {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string;
  logoUrl: string | null;
  city: string;
  stateRegion: string | null;
  country: string;
  businessTypes: string[];
  isVerified: boolean;
  isFeatured: boolean;
  avgRating: number | null;
  reviewCount: number;
  listingCount: number;
}

export function BusinessCard({ business }: { business: BusinessCardData }) {
  const locationText = [business.city, business.stateRegion, business.country]
    .filter(Boolean)
    .join(", ");

  return (
    <Link href={`/businesses/${business.slug}`} className="group block h-full">
      <Card className="flex h-full flex-col p-5 transition-all group-hover:-translate-y-0.5 group-hover:border-blue-300 group-hover:shadow-md">
        <div className="flex items-start gap-3.5">
          {business.logoUrl ? (
            <img
              src={business.logoUrl}
              alt={`${business.name} logo`}
              className="h-12 w-12 shrink-0 rounded-xl border border-[var(--color-border)] object-cover bg-slate-50"
            />
          ) : (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-[var(--color-brand)] border border-blue-100">
              {getInitials(business.name)}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="truncate text-base font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-brand)] transition-colors">
                {business.name}
              </h3>
              {business.isVerified ? (
                <Badge variant="verified" className="shrink-0">
                  <BadgeCheck className="h-3 w-3" />
                  Verified
                </Badge>
              ) : null}
            </div>

            <p className="mt-1 flex items-center gap-1 text-xs text-[var(--color-ink-muted)] truncate">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">{locationText}</span>
            </p>
          </div>
        </div>

        <p className="mt-3 line-clamp-2 text-sm text-[var(--color-ink-muted)] flex-1">
          {business.tagline || business.description}
        </p>

        {business.businessTypes.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {business.businessTypes.slice(0, 3).map((bt) => (
              <Badge key={bt} variant="neutral">
                {bt}
              </Badge>
            ))}
            {business.businessTypes.length > 3 ? (
              <Badge variant="neutral">
                +{business.businessTypes.length - 3}
              </Badge>
            ) : null}
          </div>
        ) : null}

        <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-ink-muted)]">
          <span className="inline-flex items-center gap-1">
            <Package className="h-3.5 w-3.5 text-slate-400" />
            {business.listingCount} active{" "}
            {business.listingCount === 1 ? "listing" : "listings"}
          </span>

          {business.avgRating != null ? (
            <span className="inline-flex items-center gap-1 font-medium text-[var(--color-ink)]">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {business.avgRating.toFixed(1)}
              <span className="font-normal text-[var(--color-ink-muted)]">
                ({business.reviewCount})
              </span>
            </span>
          ) : (
            <span>No reviews yet</span>
          )}
        </div>
      </Card>
    </Link>
  );
}

