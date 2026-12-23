import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AdminClient } from "@/components/features/admin-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Console",
};

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?next=/admin");
  }

  if (user.role !== "ADMIN") {
    return (
      <div className="app-container py-16">
        <Card className="mx-auto max-w-lg p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-[var(--color-verified)]">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-[var(--color-ink)]">
            Admin Access Required
          </h1>
          <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
            You are signed in as <strong>{user.email}</strong> (role:{" "}
            <code>USER</code>). For security, there is no hardcoded admin
            password.
          </p>
          <p className="mt-3 rounded-lg bg-slate-50 p-3 text-left text-xs text-[var(--color-ink-muted)]">
            If you are the site owner, run this once in your project terminal to
            promote your account to Admin:
            <code className="mt-1.5 block rounded bg-white p-2 border border-[var(--color-border)] text-[var(--color-ink)]">
              npm.cmd run make-admin -- {user.email}
            </code>
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/dashboard">
              <Button variant="outline">Back to Dashboard</Button>
            </Link>
            <Link href="/">
              <Button variant="primary">Go Home</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const [categories, currencies, businesses, listings, users] =
    await Promise.all([
      prisma.category.findMany({
        orderBy: { name: "asc" },
        include: { _count: { select: { listings: true } } },
      }),
      prisma.currency.findMany({
        orderBy: { code: "asc" },
        include: { _count: { select: { listings: true } } },
      }),
      prisma.business.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          owner: { select: { name: true } },
          _count: { select: { listings: true } },
        },
      }),
      prisma.listing.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          business: { select: { name: true } },
          category: { select: { name: true } },
          currency: { select: { code: true } },
        },
      }),
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          _count: { select: { businesses: true } },
        },
      }),
    ]);

  return (
    <div className="app-container py-8 sm:py-10 pb-16">
      <div className="mb-6">
        <Badge variant="verified" className="mb-2">
          <ShieldCheck className="h-3.5 w-3.5" />
          Admin Console
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--color-ink)]">
          Platform Management &amp; Bulk Import
        </h1>
        <p className="mt-1.5 text-sm text-[var(--color-ink-muted)]">
          Manage global industries, currencies, business verification, listing
          moderation, and CSV/JSON bulk imports.
        </p>
      </div>

      <AdminClient
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          description: c.description,
          listingCount: c._count.listings,
        }))}
        currencies={currencies.map((c) => ({
          id: c.id,
          code: c.code,
          name: c.name,
          symbol: c.symbol,
          isActive: c.isActive,
          listingCount: c._count.listings,
        }))}
        businesses={businesses.map((b) => ({
          id: b.id,
          name: b.name,
          slug: b.slug,
          city: b.city,
          country: b.country,
          email: b.email,
          ownerName: b.owner.name,
          isVerified: b.isVerified,
          isFeatured: b.isFeatured,
          status: b.status,
          listingCount: b._count.listings,
        }))}
        listings={listings.map((l) => ({
          id: l.id,
          title: l.title,
          type: l.type,
          status: l.status,
          businessName: l.business.name,
          categoryName: l.category.name,
          currencyCode: l.currency.code,
        }))}
        users={users.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          businessCount: u._count.businesses,
          createdAt: u.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}

