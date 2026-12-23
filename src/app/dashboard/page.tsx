import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { PlusCircle, ShieldCheck } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseBusinessTypes } from "@/lib/slug";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DashboardClient,
  type DashboardBookmark,
  type DashboardBusiness,
  type DashboardInquiry,
  type DashboardListing,
} from "@/components/features/dashboard-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?next=/dashboard");
  }

  const [
    businessRows,
    listingRows,
    inquiryRows,
    bookmarkRows,
    categories,
    currencies,
  ] = await Promise.all([
    prisma.business.findMany({
      where: { ownerId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { listings: true, reviews: true } },
      },
    }),
    prisma.listing.findMany({
      where: { business: { ownerId: user.id } },
      orderBy: { createdAt: "desc" },
      include: {
        business: { select: { name: true, slug: true } },
        category: { select: { name: true } },
        currency: { select: { code: true, symbol: true } },
      },
    }),
    prisma.inquiry.findMany({
      where: {
        OR: [
          { senderId: user.id },
          { recipientBusiness: { ownerId: user.id } },
        ],
      },
      orderBy: { createdAt: "desc" },
      include: {
        sender: { select: { name: true, email: true } },
        recipientBusiness: {
          select: { id: true, name: true, slug: true, ownerId: true },
        },
        listing: { select: { title: true } },
      },
    }),
    prisma.bookmark.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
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
        listing: {
          select: {
            id: true,
            title: true,
            type: true,
            business: { select: { name: true } },
          },
        },
      },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.currency.findMany({
      where: { isActive: true },
      orderBy: { code: "asc" },
      select: { id: true, code: true, symbol: true, name: true },
    }),
  ]);

  const businesses: DashboardBusiness[] = businessRows.map((b) => ({
    id: b.id,
    name: b.name,
    slug: b.slug,
    tagline: b.tagline,
    description: b.description,
    logoUrl: b.logoUrl,
    coverUrl: b.coverUrl,
    businessTypes: parseBusinessTypes(b.businessTypes),
    yearEstablished: b.yearEstablished,
    companySize: b.companySize,
    contactPerson: b.contactPerson,
    contactRole: b.contactRole,
    phone: b.phone,
    email: b.email,
    website: b.website,
    whatsapp: b.whatsapp,
    addressLine: b.addressLine,
    city: b.city,
    stateRegion: b.stateRegion,
    postalCode: b.postalCode,
    country: b.country,
    timezone: b.timezone,
    businessHours: b.businessHours,
    taxId: b.taxId,
    certifications: b.certifications,
    paymentTerms: b.paymentTerms,
    shippingTerms: b.shippingTerms,
    isVerified: b.isVerified,
    isFeatured: b.isFeatured,
    status: b.status,
    listingCount: b._count.listings,
    reviewCount: b._count.reviews,
  }));

  const listings: DashboardListing[] = listingRows.map((l) => ({
    id: l.id,
    businessId: l.businessId,
    categoryId: l.categoryId,
    currencyId: l.currencyId,
    type: l.type,
    title: l.title,
    description: l.description,
    specifications: l.specifications,
    tags: l.tags,
    imageUrl: l.imageUrl,
    unit: l.unit,
    minPrice: l.minPrice,
    maxPrice: l.maxPrice,
    moq: l.moq,
    leadTime: l.leadTime,
    shippingScope: l.shippingScope,
    status: l.status,
    businessName: l.business.name,
    businessSlug: l.business.slug,
    categoryName: l.category.name,
    currencyCode: l.currency.code,
    currencySymbol: l.currency.symbol,
  }));

  const inquiries: DashboardInquiry[] = inquiryRows.map((i) => ({
    id: i.id,
    subject: i.subject,
    message: i.message,
    quantity: i.quantity,
    targetUnit: i.targetUnit,
    contactEmail: i.contactEmail,
    contactPhone: i.contactPhone,
    status: i.status,
    replyMessage: i.replyMessage,
    repliedAt: i.repliedAt ? i.repliedAt.toISOString() : null,
    createdAt: i.createdAt.toISOString(),
    senderName: i.sender.name,
    senderEmail: i.sender.email,
    recipientBusinessId: i.recipientBusiness.id,
    recipientBusinessName: i.recipientBusiness.name,
    recipientBusinessSlug: i.recipientBusiness.slug,
    listingTitle: i.listing?.title ?? null,
    direction:
      i.recipientBusiness.ownerId === user.id ? "received" : "sent",
  }));

  const bookmarks: DashboardBookmark[] = bookmarkRows.map((bm) => ({
    id: bm.id,
    createdAt: bm.createdAt.toISOString(),
    business: bm.business,
    listing: bm.listing
      ? {
          id: bm.listing.id,
          title: bm.listing.title,
          type: bm.listing.type,
          businessName: bm.listing.business.name,
        }
      : null,
  }));

  return (
    <div className="app-container py-8 sm:py-10 pb-16">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <Badge variant={user.role === "ADMIN" ? "verified" : "brand"}>
              {user.role === "ADMIN" ? "Admin Account" : "Business Account"}
            </Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--color-ink)]">
            Welcome, {user.name}
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
            {user.email} · Manage your shops, listings, inquiries, and saved
            bookmarks.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {user.role === "ADMIN" ? (
            <Link href="/admin">
              <Button variant="outline" size="sm">
                <ShieldCheck className="h-4 w-4 text-[var(--color-verified)]" />
                Admin Console
              </Button>
            </Link>
          ) : null}
          <Link href="/post">
            <Button variant="primary" size="sm">
              <PlusCircle className="h-4 w-4" />
              Post Business / Listing
            </Button>
          </Link>
        </div>
      </div>

      <DashboardClient
        user={{
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        }}
        businesses={businesses}
        listings={listings}
        inquiries={inquiries}
        bookmarks={bookmarks}
        categories={categories}
        currencies={currencies}
      />
    </div>
  );
}

