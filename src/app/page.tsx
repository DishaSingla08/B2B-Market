import Link from "next/link";
import {
  ArrowRight,
  Building2,
  FolderKanban,
  Globe2,
  PackageSearch,
  PlusCircle,
  Search,
  ShieldCheck,
  Store,
  MessageSquare,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { parseBusinessTypes } from "@/lib/slug";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { HeroSearch } from "@/components/features/hero-search";
import {
  BusinessCard,
  type BusinessCardData,
} from "@/components/features/business-card";
import {
  ListingCard,
  type ListingCardData,
} from "@/components/features/listing-card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    businessCount,
    verifiedCount,
    rawMaterialCount,
    buyReqCount,
    productCount,
    countryRows,
    categories,
    featuredRows,
    rawMaterialRows,
    marketDemandRows,
  ] = await Promise.all([
    prisma.business.count({ where: { status: "ACTIVE" } }),
    prisma.business.count({ where: { status: "ACTIVE", isVerified: true } }),
    prisma.listing.count({
      where: {
        status: "ACTIVE",
        type: "RAW_MATERIAL_SUPPLY",
        business: { status: "ACTIVE" },
      },
    }),
    prisma.listing.count({
      where: {
        status: "ACTIVE",
        type: "BUY_REQUIREMENT",
        business: { status: "ACTIVE" },
      },
    }),
    prisma.listing.count({
      where: {
        status: "ACTIVE",
        type: "PRODUCT_FOR_SALE",
        business: { status: "ACTIVE" },
      },
    }),
    prisma.business.findMany({
      where: { status: "ACTIVE" },
      select: { country: true },
    }),
    prisma.category.findMany({
      take: 8,
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { listings: { where: { status: "ACTIVE" } } },
        },
      },
    }),
    prisma.business.findMany({
      where: { status: "ACTIVE" },
      orderBy: [
        { isFeatured: "desc" },
        { isVerified: "desc" },
        { createdAt: "desc" },
      ],
      take: 6,
      include: {
        reviews: { select: { rating: true } },
        _count: {
          select: {
            listings: { where: { status: "ACTIVE" } },
            reviews: true,
          },
        },
      },
    }),
    prisma.listing.findMany({
      where: {
        status: "ACTIVE",
        type: "RAW_MATERIAL_SUPPLY",
        business: { status: "ACTIVE" },
      },
      orderBy: { createdAt: "desc" },
      take: 4,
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
    }),
    prisma.listing.findMany({
      where: {
        status: "ACTIVE",
        type: "BUY_REQUIREMENT",
        business: { status: "ACTIVE" },
      },
      orderBy: { createdAt: "desc" },
      take: 4,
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
    }),
  ]);

  const countries = Array.from(
    new Set(countryRows.map((row) => row.country.trim()).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));

  const featuredBusinesses: BusinessCardData[] = featuredRows.map((b) => {
    const avgRating =
      b.reviews.length > 0
        ? Number(
            (
              b.reviews.reduce((sum, r) => sum + r.rating, 0) / b.reviews.length
            ).toFixed(2)
          )
        : null;
    return {
      id: b.id,
      name: b.name,
      slug: b.slug,
      tagline: b.tagline,
      description: b.description,
      logoUrl: b.logoUrl,
      city: b.city,
      stateRegion: b.stateRegion,
      country: b.country,
      businessTypes: parseBusinessTypes(b.businessTypes),
      isVerified: b.isVerified,
      isFeatured: b.isFeatured,
      avgRating,
      reviewCount: b._count.reviews,
      listingCount: b._count.listings,
    };
  });

  const rawMaterials: ListingCardData[] = rawMaterialRows;
  const marketDemands: ListingCardData[] = marketDemandRows;

  const liveStats = [
    {
      label: "Active Businesses",
      value: businessCount,
      icon: Building2,
      color: "text-[var(--color-brand)] bg-blue-50",
    },
    {
      label: "Market Demands",
      value: buyReqCount,
      icon: Store,
      color: "text-[var(--color-sell)] bg-violet-50",
    },
    {
      label: "Raw Material Offers",
      value: rawMaterialCount,
      icon: PackageSearch,
      color: "text-[var(--color-buy)] bg-emerald-50",
    },
    {
      label: "Countries Covered",
      value: countries.length,
      icon: Globe2,
      color: "text-[var(--color-verified)] bg-amber-50",
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-[var(--color-border)] bg-gradient-to-b from-blue-50/70 via-white to-[var(--color-bg)] py-14 sm:py-20">
        <div className="app-container">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
              <Badge variant="brand">
                <Globe2 className="h-3.5 w-3.5" />
                Global · All Industries
              </Badge>
              <Badge variant="buy">Direct Supplier Details</Badge>
              <Badge variant="sell">Direct Buyer Demand</Badge>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[var(--color-ink)] sm:text-5xl">
              Find where to sell your products &amp; where to buy raw materials
            </h1>
            <p className="mt-4 text-base text-[var(--color-ink-muted)] sm:text-lg">
              Connect directly with real shops, factories, wholesalers, and
              buyers worldwide — complete with company name, contact details,
              pricing, and minimum order quantities.
            </p>
          </div>

          <HeroSearch countries={countries} />

          {/* Live DB Stats */}
          <div className="mx-auto mt-10 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {liveStats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card
                  key={stat.label}
                  className="flex items-center gap-3 p-4 shadow-none"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${stat.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xl font-bold text-[var(--color-ink)]">
                      {stat.value.toLocaleString("en-US")}
                    </p>
                    <p className="truncate text-xs text-[var(--color-ink-muted)]">
                      {stat.label}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
          {verifiedCount > 0 || productCount > 0 ? (
            <p className="mt-3 text-center text-xs text-[var(--color-ink-muted)]">
              Live database total: {verifiedCount} verified{" "}
              {verifiedCount === 1 ? "business" : "businesses"} · {productCount}{" "}
              finished {productCount === 1 ? "product" : "products"} listed
            </p>
          ) : null}
        </div>
      </section>

      {/* Categories Section */}
      <section className="app-container py-12 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[var(--color-ink)]">
              Browse by Industry
            </h2>
            <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
              All industries are supported and managed live from the database.
            </p>
          </div>
          <Link
            href="/directory"
            className="inline-flex items-center gap-1 text-sm font-medium text-[var(--color-brand)] hover:underline"
          >
            View full directory
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6">
          {categories.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/markets?category=${encodeURIComponent(cat.slug)}`}
                  className="group block"
                >
                  <Card className="h-full p-5 transition-all group-hover:-translate-y-0.5 group-hover:border-blue-300 group-hover:shadow-md">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-[var(--color-ink)] group-hover:bg-blue-50 group-hover:text-[var(--color-brand)] transition-colors">
                        <FolderKanban className="h-5 w-5" />
                      </div>
                      <Badge variant="neutral">
                        {cat._count.listings}{" "}
                        {cat._count.listings === 1 ? "listing" : "listings"}
                      </Badge>
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-brand)] transition-colors">
                      {cat.name}
                    </h3>
                    {cat.description ? (
                      <p className="mt-1 line-clamp-2 text-xs text-[var(--color-ink-muted)]">
                        {cat.description}
                      </p>
                    ) : null}
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<FolderKanban className="h-6 w-6" />}
              title="No industries added yet"
              description="Categories are fully dynamic — nothing is hardcoded. Once an admin adds industries in the Admin Console, they will appear here automatically."
              action={
                <Link href="/admin">
                  <Button variant="outline">Open Admin Console</Button>
                </Link>
              }
            />
          )}
        </div>
      </section>

      {/* Featured Businesses */}
      <section className="border-y border-[var(--color-border)] bg-white py-12 sm:py-16">
        <div className="app-container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[var(--color-ink)]">
                Featured Shops &amp; Companies
              </h2>
              <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
                Verified and recently registered global businesses with full
                contact profiles.
              </p>
            </div>
            <Link
              href="/directory"
              className="inline-flex items-center gap-1 text-sm font-medium text-[var(--color-brand)] hover:underline"
            >
              Browse all businesses
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6">
            {featuredBusinesses.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {featuredBusinesses.map((biz) => (
                  <BusinessCard key={biz.id} business={biz} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Building2 className="h-6 w-6" />}
                title="No businesses registered yet"
                description="Register your shop or company to appear here with your full address, contact details, products sold, and raw materials supplied."
                action={
                  <Link href="/post">
                    <Button variant="primary">
                      <PlusCircle className="h-4 w-4" />
                      Register Your Business
                    </Button>
                  </Link>
                }
              />
            )}
          </div>
        </div>
      </section>

      {/* Latest Raw Materials & Market Demands */}
      <section className="app-container py-12 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-2">
          {/* Raw Materials */}
          <div>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <Badge variant="buy" className="mb-2">
                  Where to Buy
                </Badge>
                <h2 className="text-xl font-bold tracking-tight text-[var(--color-ink)]">
                  Latest Raw Material Suppliers
                </h2>
              </div>
              <Link
                href="/raw-materials"
                className="inline-flex items-center gap-1 text-sm font-medium text-[var(--color-buy)] hover:underline"
              >
                See all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-5">
              {rawMaterials.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {rawMaterials.map((item) => (
                    <ListingCard key={item.id} listing={item} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<PackageSearch className="h-6 w-6" />}
                  title="No raw material listings yet"
                  description="Suppliers can post bulk raw materials with pricing, currency, MOQ, and lead times."
                  action={
                    <Link href="/post?type=RAW_MATERIAL_SUPPLY">
                      <Button variant="buy" size="sm">
                        Post Raw Material
                      </Button>
                    </Link>
                  }
                />
              )}
            </div>
          </div>

          {/* Market Demands */}
          <div>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <Badge variant="sell" className="mb-2">
                  Where to Sell
                </Badge>
                <h2 className="text-xl font-bold tracking-tight text-[var(--color-ink)]">
                  Latest Market Demands (Buyers)
                </h2>
              </div>
              <Link
                href="/markets"
                className="inline-flex items-center gap-1 text-sm font-medium text-[var(--color-sell)] hover:underline"
              >
                See all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-5">
              {marketDemands.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {marketDemands.map((item) => (
                    <ListingCard key={item.id} listing={item} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<Store className="h-6 w-6" />}
                  title="No buy requirements posted yet"
                  description="Post what your company wants to buy so global manufacturers and sellers can send you quotes."
                  action={
                    <Link href="/post?type=BUY_REQUIREMENT">
                      <Button variant="sell" size="sm">
                        Post Buy Requirement
                      </Button>
                    </Link>
                  }
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t border-[var(--color-border)] bg-white py-12 sm:py-16">
        <div className="app-container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-[var(--color-ink)]">
              How it works
            </h2>
            <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
              Built for transparent global sourcing and sales — from raw input
              to finished product buyers.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <Card className="p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[var(--color-brand)]">
                <Search className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-[var(--color-ink)]">
                1. Search Markets or Materials
              </h3>
              <p className="mt-1.5 text-sm text-[var(--color-ink-muted)]">
                Filter across industries, countries, currencies, business types,
                and minimum order quantities.
              </p>
            </Card>

            <Card className="p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[var(--color-buy)]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-[var(--color-ink)]">
                2. Review Full Company Details
              </h3>
              <p className="mt-1.5 text-sm text-[var(--color-ink-muted)]">
                See exact shop or company name, address, phone, email, website,
                verification status, ratings, and full catalog.
              </p>
            </Card>

            <Card className="p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-[var(--color-sell)]">
                <MessageSquare className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-[var(--color-ink)]">
                3. Contact &amp; Close Deals Directly
              </h3>
              <p className="mt-1.5 text-sm text-[var(--color-ink-muted)]">
                Send quote requests and track every reply right inside your
                business dashboard.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="app-container py-12 sm:py-16">
        <div className="rounded-2xl bg-[var(--color-ink)] px-6 py-12 text-center text-white sm:px-12">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Ready to list your shop or find global trade partners?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
            Create an account to publish your company profile, showcase finished
            goods or raw materials, and receive direct buyer inquiries.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link href="/register">
              <Button variant="primary" size="lg">
                Create Free Account
              </Button>
            </Link>
            <Link href="/directory">
              <Button
                variant="outline"
                size="lg"
                className="border-slate-600 bg-transparent text-white hover:bg-slate-800 hover:text-white"
              >
                Explore Directory
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
