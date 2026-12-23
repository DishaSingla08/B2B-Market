import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  BadgeCheck,
  Building2,
  Calendar,
  Clock,
  ExternalLink,
  FileText,
  Globe2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  Truck,
  CreditCard,
  Users,
  ArrowLeft,
  PackageSearch,
  Store,
  Package,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { parseBusinessTypes } from "@/lib/slug";
import { isTestDataEnabled, testDataFilter } from "@/lib/test-data";
import { formatPriceRange, getInitials, getListingTypeMeta } from "@/lib/format";
import { safeUrl } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { BookmarkButton } from "@/components/features/bookmark-button";
import { InquiryForm } from "@/components/features/inquiry-form";
import { ReviewSection } from "@/components/features/review-section";
import {
  ListingCard,
  type ListingCardData,
} from "@/components/features/listing-card";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const business = await prisma.business.findFirst({
    where: { OR: [{ slug }, { id: slug }] },
    select: { name: true, tagline: true, city: true, country: true },
  });
  if (!business) return { title: "Business Not Found" };
  return {
    title: `${business.name} — ${business.city}, ${business.country}`,
    description:
      business.tagline ||
      `Full company profile, contact details, products, and raw material listings for ${business.name}.`,
  };
}

export default async function BusinessDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const currentUser = await getSessionUser();

  const td = testDataFilter();
  const business = await prisma.business.findFirst({
    where: { OR: [{ slug }, { id: slug }] },
    include: {
      listings: {
        where: { status: "ACTIVE", ...td },
        orderBy: { createdAt: "desc" },
        include: {
          category: { select: { id: true, name: true, slug: true } },
          currency: { select: { id: true, code: true, symbol: true, name: true } },
        },
      },
      reviews: {
        where: { ...td },
        orderBy: { createdAt: "desc" },
        include: { author: { select: { id: true, name: true } } },
      },
    },
  });

  if (!business) notFound();
  if (business.isTestData && !isTestDataEnabled()) notFound();
  if (
    business.status !== "ACTIVE" &&
    (!currentUser ||
      (currentUser.id !== business.ownerId && currentUser.role !== "ADMIN"))
  ) {
    notFound();
  }

  const bookmark = currentUser
    ? await prisma.bookmark.findUnique({
        where: {
          userId_businessId: {
            userId: currentUser.id,
            businessId: business.id,
          },
        },
        select: { id: true },
      })
    : null;

  const businessTypes = parseBusinessTypes(business.businessTypes);
  const avgRating =
    business.reviews.length > 0
      ? Number(
          (
            business.reviews.reduce((sum, r) => sum + r.rating, 0) /
            business.reviews.length
          ).toFixed(2)
        )
      : null;

  const fullAddress = [
    business.addressLine,
    business.city,
    business.stateRegion,
    business.postalCode,
    business.country,
  ]
    .filter(Boolean)
    .join(", ");

  const productsForSale = business.listings.filter(
    (l) => l.type === "PRODUCT_FOR_SALE"
  );
  const rawMaterials = business.listings.filter(
    (l) => l.type === "RAW_MATERIAL_SUPPLY"
  );
  const buyRequirements = business.listings.filter(
    (l) => l.type === "BUY_REQUIREMENT"
  );

  const categoryIds = Array.from(
    new Set(business.listings.map((l) => l.categoryId))
  );

  const relatedMatches: ListingCardData[] =
    categoryIds.length > 0
      ? await prisma.listing.findMany({
          where: {
            status: "ACTIVE",
            businessId: { not: business.id },
            categoryId: { in: categoryIds },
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
        })
      : [];

  const websiteUrl = safeUrl(business.website);
  const whatsappClean = business.whatsapp?.replace(/[^\d+]/g, "") || "";

  const isOwner = currentUser?.id === business.ownerId;

  function renderCatalogGroup(
    title: string,
    icon: React.ReactNode,
    items: typeof rawMaterials
  ) {
    if (items.length === 0) return null;
    return (
      <div className="space-y-3">
        <h3 className="flex items-center gap-2 text-base font-semibold text-[var(--color-ink)]">
          {icon}
          {title}
          <Badge variant="neutral">{items.length}</Badge>
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((item) => {
            const meta = getListingTypeMeta(item.type);
            return (
              <Link
                key={item.id}
                href={`/listings/${item.id}`}
                className="group block"
              >
                <Card className="h-full p-4 transition-all group-hover:border-blue-300 group-hover:shadow-md">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={meta.variant}>{meta.shortLabel}</Badge>
                    <span className="truncate text-xs text-[var(--color-ink-muted)]">
                      {item.category.name}
                    </span>
                  </div>
                  <h4 className="mt-2.5 text-sm font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-brand)]">
                    {item.title}
                  </h4>
                  <p className="mt-1 line-clamp-2 text-xs text-[var(--color-ink-muted)]">
                    {item.description}
                  </p>
                  <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs">
                    <p className="font-semibold text-[var(--color-ink)]">
                      {formatPriceRange(
                        item.minPrice,
                        item.maxPrice,
                        item.currency.symbol,
                        item.currency.code,
                        item.unit
                      )}
                    </p>
                    <p className="mt-0.5 text-[var(--color-ink-muted)]">
                      {item.moq != null
                        ? `MOQ: ${item.moq.toLocaleString("en-US")} ${item.unit}`
                        : "Flexible MOQ"}
                      {item.leadTime ? ` · Lead: ${item.leadTime}` : ""}
                    </p>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="pb-16">
      {/* Top Banner */}
      <div className="border-b border-[var(--color-border)] bg-white">
        {business.coverUrl ? (
          <div className="h-44 w-full overflow-hidden bg-slate-100 sm:h-56">
            <img
              src={business.coverUrl}
              alt={`${business.name} cover`}
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div className="h-24 w-full bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700" />
        )}

        <div className="app-container py-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4 sm:items-center">
              {business.logoUrl ? (
                <img
                  src={business.logoUrl}
                  alt={`${business.name} logo`}
                  className="h-16 w-16 shrink-0 rounded-2xl border border-[var(--color-border)] bg-white object-cover shadow-xs sm:h-20 sm:w-20"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 text-xl font-bold text-[var(--color-brand)] shadow-xs sm:h-20 sm:w-20 sm:text-2xl">
                  {getInitials(business.name)}
                </div>
              )}

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
                    {business.name}
                  </h1>
                  {business.isVerified ? (
                    <Badge variant="verified">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      Verified
                    </Badge>
                  ) : null}
                  {business.isFeatured ? (
                    <Badge variant="brand">Featured</Badge>
                  ) : null}
                  {business.status !== "ACTIVE" ? (
                    <Badge variant="danger">{business.status}</Badge>
                  ) : null}
                </div>
                {business.tagline ? (
                  <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
                    {business.tagline}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <BookmarkButton
                businessId={business.id}
                initialBookmarkId={bookmark?.id ?? null}
                isAuthenticated={Boolean(currentUser)}
                label="Save Business"
              />
              <a href="#inquiry">
                <Button variant="primary" size="sm">
                  Request Quote
                </Button>
              </a>
              {isOwner ? (
                <Link href="/dashboard">
                  <Button variant="outline" size="sm">
                    Manage in Dashboard
                  </Button>
                </Link>
              ) : null}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[var(--color-ink-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-slate-400" />
              {business.city}
              {business.stateRegion ? `, ${business.stateRegion}` : ""},{" "}
              {business.country}
            </span>
            {avgRating != null ? (
              <a
                href="#reviews"
                className="inline-flex items-center gap-1 font-medium text-[var(--color-ink)] hover:text-[var(--color-brand)]"
              >
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {avgRating.toFixed(1)} ({business.reviews.length}{" "}
                {business.reviews.length === 1 ? "review" : "reviews"})
              </a>
            ) : (
              <span className="inline-flex items-center gap-1">
                <Star className="h-4 w-4 text-slate-300" />
                No reviews yet
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Package className="h-4 w-4 text-slate-400" />
              {business.listings.length} active{" "}
              {business.listings.length === 1 ? "listing" : "listings"}
            </span>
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
        </div>
      </div>

      {/* Main Content */}
      <div className="app-container mt-8">
        <Link
          href="/directory"
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-brand)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Directory
        </Link>

        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          {/* Left Column */}
          <div className="space-y-8 min-w-0">
            {/* Overview */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-[var(--color-ink)]">
                About {business.name}
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--color-ink-muted)]">
                {business.description}
              </p>

              <div className="mt-6 grid gap-4 border-t border-[var(--color-border)] pt-5 sm:grid-cols-2">
                {business.yearEstablished ? (
                  <div className="flex items-start gap-2.5 text-sm">
                    <Calendar className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-[var(--color-ink-muted)]">
                        Year Established
                      </p>
                      <p className="font-medium text-[var(--color-ink)]">
                        {business.yearEstablished}
                      </p>
                    </div>
                  </div>
                ) : null}
                {business.companySize ? (
                  <div className="flex items-start gap-2.5 text-sm">
                    <Users className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-[var(--color-ink-muted)]">
                        Company Size
                      </p>
                      <p className="font-medium text-[var(--color-ink)]">
                        {business.companySize}
                      </p>
                    </div>
                  </div>
                ) : null}
                {business.taxId ? (
                  <div className="flex items-start gap-2.5 text-sm">
                    <FileText className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-[var(--color-ink-muted)]">
                        Registration / Tax ID
                      </p>
                      <p className="font-medium text-[var(--color-ink)]">
                        {business.taxId}
                      </p>
                    </div>
                  </div>
                ) : null}
                {business.certifications ? (
                  <div className="flex items-start gap-2.5 text-sm">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-[var(--color-ink-muted)]">
                        Certifications
                      </p>
                      <p className="font-medium text-[var(--color-ink)]">
                        {business.certifications}
                      </p>
                    </div>
                  </div>
                ) : null}
                {business.paymentTerms ? (
                  <div className="flex items-start gap-2.5 text-sm">
                    <CreditCard className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-[var(--color-ink-muted)]">
                        Payment Terms
                      </p>
                      <p className="font-medium text-[var(--color-ink)]">
                        {business.paymentTerms}
                      </p>
                    </div>
                  </div>
                ) : null}
                {business.shippingTerms ? (
                  <div className="flex items-start gap-2.5 text-sm">
                    <Truck className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-[var(--color-ink-muted)]">
                        Shipping / Incoterms
                      </p>
                      <p className="font-medium text-[var(--color-ink)]">
                        {business.shippingTerms}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>
            </Card>

            {/* Catalog */}
            <section className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[var(--color-ink)]">
                  Products, Raw Materials &amp; Requirements
                </h2>
                {isOwner ? (
                  <Link href="/post">
                    <Button variant="outline" size="sm">
                      + Add Listing
                    </Button>
                  </Link>
                ) : null}
              </div>

              {business.listings.length > 0 ? (
                <div className="space-y-8">
                  {renderCatalogGroup(
                    "Raw Materials Supplied",
                    <PackageSearch className="h-4 w-4 text-[var(--color-buy)]" />,
                    rawMaterials
                  )}
                  {renderCatalogGroup(
                    "Finished Products for Sale",
                    <Package className="h-4 w-4 text-[var(--color-brand)]" />,
                    productsForSale
                  )}
                  {renderCatalogGroup(
                    "Buy Requirements (Markets)",
                    <Store className="h-4 w-4 text-[var(--color-sell)]" />,
                    buyRequirements
                  )}
                </div>
              ) : (
                <EmptyState
                  icon={<Building2 className="h-6 w-6" />}
                  title="No active listings yet"
                  description="This business has registered its profile but has not posted products, raw materials, or buy requirements yet."
                />
              )}
            </section>

            {/* Related Matches */}
            {relatedMatches.length > 0 ? (
              <section className="space-y-4">
                <h2 className="text-xl font-bold text-[var(--color-ink)]">
                  Related Markets &amp; Suppliers
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {relatedMatches.map((item) => (
                    <ListingCard key={item.id} listing={item} />
                  ))}
                </div>
              </section>
            ) : null}

            {/* Reviews */}
            <ReviewSection
              businessId={business.id}
              businessOwnerId={business.ownerId}
              initialReviews={business.reviews.map((r) => ({
                id: r.id,
                rating: r.rating,
                title: r.title,
                comment: r.comment,
                createdAt: r.createdAt.toISOString(),
                author: r.author,
              }))}
              avgRating={avgRating}
              currentUser={
                currentUser
                  ? {
                      id: currentUser.id,
                      name: currentUser.name,
                      role: currentUser.role,
                    }
                  : null
              }
            />
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Complete Contact Details */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-[var(--color-ink)]">
                Complete Contact Details
              </h2>

              <div className="mt-4 space-y-3.5 text-sm">
                {business.contactPerson ? (
                  <div>
                    <p className="text-xs text-[var(--color-ink-muted)]">
                      Contact Person
                    </p>
                    <p className="font-medium text-[var(--color-ink)]">
                      {business.contactPerson}
                      {business.contactRole ? ` (${business.contactRole})` : ""}
                    </p>
                  </div>
                ) : null}

                <div className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-[var(--color-ink-muted)]">
                      Full Address
                    </p>
                    <p className="font-medium text-[var(--color-ink)]">
                      {fullAddress}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-[var(--color-ink-muted)]">
                      Phone
                    </p>
                    <a
                      href={`tel:${business.phone}`}
                      className="font-medium text-[var(--color-brand)] hover:underline"
                    >
                      {business.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-xs text-[var(--color-ink-muted)]">
                      Email
                    </p>
                    <a
                      href={`mailto:${business.email}`}
                      className="break-all font-medium text-[var(--color-brand)] hover:underline"
                    >
                      {business.email}
                    </a>
                  </div>
                </div>

                {websiteUrl ? (
                  <div className="flex items-start gap-2.5">
                    <Globe2 className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-xs text-[var(--color-ink-muted)]">
                        Website
                      </p>
                      <a
                        href={websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 break-all font-medium text-[var(--color-brand)] hover:underline"
                      >
                        {business.website}
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    </div>
                  </div>
                ) : null}

                {whatsappClean ? (
                  <div className="flex items-start gap-2.5">
                    <MessageCircle className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                    <div>
                      <p className="text-xs text-[var(--color-ink-muted)]">
                        WhatsApp
                      </p>
                      <a
                        href={`https://wa.me/${whatsappClean.replace(/^\+/, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-emerald-700 hover:underline"
                      >
                        {business.whatsapp}
                      </a>
                    </div>
                  </div>
                ) : null}

                {business.businessHours || business.timezone ? (
                  <div className="flex items-start gap-2.5">
                    <Clock className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-[var(--color-ink-muted)]">
                        Business Hours
                      </p>
                      <p className="font-medium text-[var(--color-ink)]">
                        {business.businessHours || "Contact for hours"}
                        {business.timezone ? ` (${business.timezone})` : ""}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>
            </Card>

            {/* Direct Inquiry Form */}
            <InquiryForm
              recipientBusinessId={business.id}
              recipientBusinessName={business.name}
              listingOptions={business.listings.map((l) => ({
                id: l.id,
                title: l.title,
                unit: l.unit,
              }))}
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
    </div>
  );
}
