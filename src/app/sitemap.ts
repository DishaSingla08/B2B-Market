import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { appConfig } from "@/lib/env";
import { testDataFilter } from "@/lib/test-data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = appConfig.url;
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/markets`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: `${baseUrl}/raw-materials`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: `${baseUrl}/directory`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
  ];

  const td = testDataFilter();
  const [businesses, listings] = await Promise.all([
    prisma.business.findMany({
      where: { status: "ACTIVE", ...td },
      select: { slug: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
      take: 1000,
    }),
    prisma.listing.findMany({
      where: { status: "ACTIVE", business: { status: "ACTIVE", ...td }, ...td },
      select: { id: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
      take: 2000,
    }),
  ]);

  const businessRoutes: MetadataRoute.Sitemap = businesses.map((b) => ({
    url: `${baseUrl}/businesses/${b.slug}`,
    lastModified: b.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const listingRoutes: MetadataRoute.Sitemap = listings.map((l) => ({
    url: `${baseUrl}/listings/${l.id}`,
    lastModified: l.updatedAt,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...businessRoutes, ...listingRoutes];
}

