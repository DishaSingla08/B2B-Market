import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { ListingType } from "@prisma/client";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  Clock,
  Globe2,
  Mail,
  MapPin,
  Package,
  Phone,
  Tag,
  Truck,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { parseBusinessTypes } from "@/lib/slug";
import { safeUrl } from "@/lib/api";
import { isTestDataEnabled, testDataFilter } from "@/lib/test-data";
import { formatPriceRange, getInitials, getListingTypeMeta } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BookmarkButton } from "@/components/features/bookmark-button";
import { InquiryForm } from "@/components/features/inquiry-form";
import {
  ListingCard,
  type ListingCardData,
} from "@/components/features/listing-card";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ id: string }> };

function complementaryTypes(type: ListingType): ListingType[] {
  if (type === "BUY_REQUIREMENT") {
    return ["PRODUCT_FOR_SALE", "RAW_MATERIAL_SUPPLY"];
  }
  if (type === "PRODUCT_FOR_SALE") {
    return ["BUY_REQUIREMENT", "RAW_MATERIAL_SUPPLY"];
  }
  return ["BUY_REQUIREMENT", "PRODUCT_FOR_SALE"];
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const listing = await prisma.listing.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    select: { title: true, description: true, business: { select: { name: true } } },
  });
  if (!listing) return { title: "Listing Not Found" };
  return {
    title: `${listing.title} — ${listing.business.name}`,
    description: listing.description.slice(0, 155),
  };
}

export default async function ListingDetailPage({ params }: PageProps) {
  const { id } = await params;
  const currentUser = await getSessionUser();

  const listing = await prisma.listing.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      currency: { select: { id: true, code: true, symbol: true, name: true } },
      business: true,
    },
  });

  if (!listing) notFound();
  if (
    (listing.isTestData || listing.business.isTestData) &&
    !isTestDataEnabled()
  ) {
    notFound();
  }
  if (
    (listing.status !== "ACTIVE" || listing.business.status !== "ACTIVE") &&
    (!currentUser ||
      (currentUser.id !== listing.business.ownerId &&
        currentUser.role !== "ADMIN"))
  ) {
    notFound();
  }

  const bookmark = currentUser
    ? await prisma.bookmark.findUnique({
        where: {
          userId_listingId: {
            userId: currentUser.id,
            listingId: listing.id,
          },
        },
        select: { id: true },
      })
    : null;

  const td = testDataFilter();
  const matches: ListingCardData[] = await prisma.listing.findMany({
    where: {
      id: { not: listing.id },
      businessId: { not: listing.businessId },
      categoryId: listing.categoryId,
      type: { in: complementaryTypes(listing.type) },
      status: "ACTIVE",
      business: { status: "ACTIVE", ...td },
      ...td,
    },
    take: 4,
    orderBy: { createdAt: "desc" },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      currency: { select: { id: true, code: true, symbol: true } },
      business: {
        select: {
          id: true,
          name: true,
          slug: true,
          city: true,
          country: true,
          isVerified: true,
        },
      },
    },
  });

  const meta = getListingTypeMeta(listing.type);
  const businessTypes = parseBusinessTypes(listing.business.businessTypes);
  const tags = listing.tags
    ? listing.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  const backHref =
    listing.type === "RAW_MATERIAL_SUPPLY" ? "/raw-materials" : "/markets";
  const backLabel =
    listing.type === "RAW_MATERIAL_SUPPLY"
      ? "Back to Raw Materials"
      : "Back to Find Markets";

  return (
    <div className="app-container py-8 pb-16">
      <Link
        href={backHref}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-brand)]"
      >
        <ArrowLeft className="h-4 w-4" />
        {backLabel}
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Left Column */}
        <div className="space-y-6 min-w-0">
          <Card className="overflow-hidden p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={meta.variant}>{meta.label}</Badge>
                <Link
                  href={`/markets?category=${encodeURIComponent(
                    listing.category.slug
                  )}`}
                >
                  <Badge variant="neutral" className="hover:border-blue-300">
                    {listing.category.name}
                  </Badge>
                </Link>
                {listing.status !== "ACTIVE" ? (
                  <Badge variant="danger">{listing.status}</Badge>
                ) : null}
              </div>

              <BookmarkButton
                listingId={listing.id}
                initialBookmarkId={bookmark?.id ?? null}
                isAuthenticated={Boolean(currentUser)}
                label="Save Listing"
              />
            </div>

            <h1 className="mt-4 text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
              {listing.title}
            </h1>

            {listing.imageUrl ? (
              <div className="mt-5 overflow-hidden rounded-xl border border-[var(--color-border)] bg-slate-50">
                <img
                  src={listing.imageUrl}
                  alt={listing.title}
                  className="max-h-96 w-full object-cover"
                />
              </div>
            ) : null}

            <div className="mt-5 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-[var(--color-ink-muted)]">
                  Price / Budget
                </p>
                <p className="mt-0.5 text-base font-bold text-[var(--color-ink)]">
                  {formatPriceRange(
                    listing.minPrice,
                    listing.maxPrice,
                    listing.currency.symbol,
                    listing.currency.code,
                    listing.unit
                  )}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-ink-muted)]">
                  Minimum Order (MOQ)
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-base font-semibold text-[var(--color-ink)]">
                  <Package className="h-4 w-4 text-slate-400" />
                  {listing.moq != null
                    ? `${listing.moq.toLocaleString("en-US")} ${listing.unit}`
                    : "Flexible"}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--color-ink-muted)]">
                  Lead Time
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-base font-semibold text-[var(--color-ink)]">
                  <Clock className="h-4 w-4 text-slate-400" />
                  {listing.leadTime || "Confirm on inquiry"}
                </p>
              </div>
            </div>

            {listing.shippingScope ? (
              <p className="mt-4 inline-flex items-center gap-2 text-sm text-[var(--color-ink-muted)]">
                <Truck className="h-4 w-4 text-slate-400" />
                Shipping / Delivery scope:{" "}
                <strong className="text-[var(--color-ink)]">
                  {listing.shippingScope}
                </strong>
              </p>
            ) : null}

            <div className="mt-6 border-t border-[var(--color-border)] pt-5">
              <h2 className="text-base font-semibold text-[var(--color-ink)]">
                Description
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--color-ink-muted)]">
                {listing.description}
              </p>
            </div>

            {listing.specifications ? (
              <div className="mt-6 border-t border-[var(--color-border)] pt-5">
                <h2 className="text-base font-semibold text-[var(--color-ink)]">
                  Technical Specifications
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--color-ink-muted)]">
                  {listing.specifications}
                </p>
              </div>
            ) : null}

            {tags.length > 0 ? (
              <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[var(--color-border)] pt-5">
                <Tag className="h-4 w-4 text-slate-400" />
                {tags.map((tag) => (
                  <Badge key={tag} variant="neutral">
                    {tag}
                  </Badge>
                ))}
              </div>
            ) : null}
          </Card>

          {/* Smart Related Matches */}
          {matches.length > 0 ? (
            <section className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-[var(--color-ink)]">
                  {listing.type === "BUY_REQUIREMENT"
                    ? "Matching Suppliers & Products"
                    : "Related Market Demands & Raw Materials"}
                </h2>
                <p className="text-sm text-[var(--color-ink-muted)]">
                  Other active businesses in{" "}
                  <strong>{listing.category.name}</strong>.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {matches.map((item) => (
                  <ListingCard key={item.id} listing={item} />
                ))}
              </div>
            </section>
          ) : null}
        </div>

        {/* Right Column: Company Details + Inquiry */}
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-muted)]">
              {listing.type === "BUY_REQUIREMENT"
                ? "Posted By Buyer / Company"
                : "Listed By Shop / Company"}
            </h2>

            <div className="mt-3 flex items-start gap-3">
              {listing.business.logoUrl ? (
                <img
                  src={listing.business.logoUrl}
                  alt={listing.business.name}
                  className="h-12 w-12 rounded-xl border border-[var(--color-border)] object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-[var(--color-brand)] border border-blue-100">
                  {getInitials(listing.business.name)}
                </div>
              )}
              <div className="min-w-0">
                <Link
                  href={`/businesses/${listing.business.slug}`}
                  className="text-base font-bold text-[var(--color-ink)] hover:text-[var(--color-brand)]"
                >
                  {listing.business.name}
                </Link>
                {listing.business.isVerified ? (
                  <div className="mt-1">
                    <Badge variant="verified">
                      <BadgeCheck className="h-3 w-3" />
                      Verified
                    </Badge>
                  </div>
                ) : null}
              </div>
            </div>

            {businessTypes.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {businessTypes.map((bt) => (
                  <Badge key={bt} variant="neutral">
                    {bt}
                  </Badge>
                ))}
              </div>
            ) : null}

            <div className="mt-4 space-y-2.5 border-t border-[var(--color-border)] pt-4 text-sm">
              <p className="flex items-start gap-2 text-[var(--color-ink-muted)]">
                <MapPin className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                <span>
                  {[
                    listing.business.addressLine,
                    listing.business.city,
                    listing.business.stateRegion,
                    listing.business.country,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-slate-400" />
                <a
                  href={`tel:${listing.business.phone}`}
                  className="font-medium text-[var(--color-brand)] hover:underline"
                >
                  {listing.business.phone}
                </a>
              </p>
              <p className="flex items-center gap-2 min-w-0">
                <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                <a
                  href={`mailto:${listing.business.email}`}
                  className="break-all font-medium text-[var(--color-brand)] hover:underline"
                >
                  {listing.business.email}
                </a>
              </p>
              {safeUrl(listing.business.website) ? (
                <p className="flex items-center gap-2 min-w-0">
                  <Globe2 className="h-4 w-4 shrink-0 text-slate-400" />
                  <a
                    href={safeUrl(listing.business.website) as string}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-all font-medium text-[var(--color-brand)] hover:underline"
                  >
                    {listing.business.website}
                  </a>
                </p>
              ) : null}
            </div>

            <Link
              href={`/businesses/${listing.business.slug}`}
              className="mt-5 block"
            >
              <Button variant="outline" className="w-full">
                <Building2 className="h-4 w-4" />
                View Full Company Profile
              </Button>
            </Link>
          </Card>

          <InquiryForm
            recipientBusinessId={listing.business.id}
            recipientBusinessName={listing.business.name}
            defaultListingId={listing.id}
            defaultSubject={`Inquiry about ${listing.title}`}
            defaultUnit={listing.unit}
            currentUser={
              currentUser
                ? {
                    id: currentUser.id,
                    name: currentUser.name,
                    email: currentUser.email,
                  }
                : null
            }
          />
        </div>
      </div>
    </div>
  );
}

