import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { PlusCircle } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { testDataFilter } from "@/lib/test-data";
import { Badge } from "@/components/ui/badge";
import { PostHub } from "@/components/features/post-hub";
import type { ListingType } from "@/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Post Business or Listing",
};

interface PostPageProps {
  searchParams: Promise<{ type?: string; tab?: string }>;
}

export default async function PostPage({ searchParams }: PostPageProps) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?next=/post");
  }

  const sp = await searchParams;
  const rawType = sp.type || sp.tab || "";
  const validTypes: ListingType[] = [
    "PRODUCT_FOR_SALE",
    "RAW_MATERIAL_SUPPLY",
    "BUY_REQUIREMENT",
  ];
  const initialTab = validTypes.includes(rawType as ListingType)
    ? (rawType as ListingType)
    : "business";

  const td = testDataFilter();
  const [businesses, categories, currencies] = await Promise.all([
    prisma.business.findMany({
      where: { ownerId: user.id, ...td },
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true },
    }),
    prisma.category.findMany({
      where: { ...td },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.currency.findMany({
      where: { isActive: true, ...td },
      orderBy: { code: "asc" },
      select: { id: true, code: true, symbol: true, name: true },
    }),
  ]);

  return (
    <div className="app-container py-8 sm:py-10 pb-16">
      <div className="mb-6">
        <Badge variant="brand" className="mb-2">
          <PlusCircle className="h-3.5 w-3.5" />
          Publish Live
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--color-ink)]">
          Post Your Business or Requirement
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm sm:text-base text-[var(--color-ink-muted)]">
          Add your shop or company profile with complete contact details, offer
          products or raw materials, or post what you are looking to buy.
        </p>
      </div>

      <PostHub
        initialTab={initialTab}
        defaultEmail={user.email}
        isAdmin={user.role === "ADMIN"}
        initialBusinesses={businesses}
        categories={categories}
        currencies={currencies}
      />
    </div>
  );
}

