import { NextResponse } from "next/server";
import type { ListingType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import {
  jsonError,
  parseJsonBody,
  requireAuth,
  safeUrl,
  validationErrorResponse,
} from "@/lib/api";
import { normalizeTags, parseBusinessTypes } from "@/lib/slug";
import { listingUpdateSchema } from "@/lib/validators";
import { isTestDataEnabled, testDataFilter } from "@/lib/test-data";

type RouteContext = { params: Promise<{ id: string }> };

function complementaryTypes(type: ListingType): ListingType[] {
  if (type === "BUY_REQUIREMENT") {
    return ["PRODUCT_FOR_SALE", "RAW_MATERIAL_SUPPLY"];
  }
  if (type === "PRODUCT_FOR_SALE") {
    return ["BUY_REQUIREMENT", "RAW_MATERIAL_SUPPLY"];
  }
  return ["BUY_REQUIREMENT", "PRODUCT_FOR_SALE"];
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    const listing = await prisma.listing.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: {
        business: {
          include: {
            reviews: { select: { rating: true } },
            _count: { select: { reviews: true, listings: { where: { status: "ACTIVE" } } } },
          },
        },
        category: { select: { id: true, name: true, slug: true } },
        currency: { select: { id: true, code: true, name: true, symbol: true } },
      },
    });

    if (!listing) return jsonError("Listing not found", 404);
    if (
      (listing.isTestData || listing.business.isTestData) &&
      !isTestDataEnabled()
    ) {
      return jsonError("Listing not found", 404);
    }

    if (listing.status !== "ACTIVE" || listing.business.status !== "ACTIVE") {
      const user = await getSessionUser();
      if (
        !user ||
        (user.id !== listing.business.ownerId && user.role !== "ADMIN")
      ) {
        return jsonError("Listing not found", 404);
      }
    }

    const avgRating =
      listing.business.reviews.length > 0
        ? Number(
            (
              listing.business.reviews.reduce((sum, r) => sum + r.rating, 0) /
              listing.business.reviews.length
            ).toFixed(2)
          )
        : null;

    const td = testDataFilter();
    const matchTypes = complementaryTypes(listing.type);
    const matches = await prisma.listing.findMany({
      where: {
        id: { not: listing.id },
        businessId: { not: listing.businessId },
        categoryId: listing.categoryId,
        type: { in: matchTypes },
        status: "ACTIVE",
        business: { status: "ACTIVE", ...td },
        ...td,
      },
      take: 6,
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
        category: { select: { id: true, name: true, slug: true } },
        currency: { select: { id: true, code: true, symbol: true } },
      },
    });

    const { reviews: _ignored, ...businessRest } = listing.business;

    return NextResponse.json({
      listing: {
        ...listing,
        business: {
          ...businessRest,
          businessTypes: parseBusinessTypes(listing.business.businessTypes),
          avgRating,
          reviewCount: listing.business._count.reviews,
          listingCount: listing.business._count.listings,
        },
      },
      matches,
    });
  } catch (err) {
    console.error("GET /api/listings/[id] error:", err);
    return jsonError("Failed to load listing", 500);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.listing.findUnique({
    where: { id },
    include: { business: { select: { ownerId: true } } },
  });
  if (!existing) return jsonError("Listing not found", 404);

  if (existing.business.ownerId !== auth.user.id && auth.user.role !== "ADMIN") {
    return jsonError("You do not have permission to edit this listing", 403);
  }

  const body = await parseJsonBody(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = listingUpdateSchema.safeParse(body);
  if (!parsed.success) return validationErrorResponse(parsed.error);

  const data = parsed.data;
  const nextMin = data.minPrice !== undefined ? data.minPrice : existing.minPrice;
  const nextMax = data.maxPrice !== undefined ? data.maxPrice : existing.maxPrice;
  if (nextMin != null && nextMax != null && nextMax < nextMin) {
    return jsonError("Max price must be greater than or equal to min price", 400);
  }

  try {
    const updated = await prisma.listing.update({
      where: { id },
      data: {
        ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
        ...(data.currencyId !== undefined ? { currencyId: data.currencyId } : {}),
        ...(data.type !== undefined ? { type: data.type } : {}),
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.specifications !== undefined
          ? { specifications: data.specifications }
          : {}),
        ...(data.tags !== undefined ? { tags: normalizeTags(data.tags) } : {}),
        ...(data.imageUrl !== undefined ? { imageUrl: safeUrl(data.imageUrl) } : {}),
        ...(data.unit !== undefined ? { unit: data.unit } : {}),
        ...(data.minPrice !== undefined ? { minPrice: data.minPrice } : {}),
        ...(data.maxPrice !== undefined ? { maxPrice: data.maxPrice } : {}),
        ...(data.moq !== undefined ? { moq: data.moq } : {}),
        ...(data.leadTime !== undefined ? { leadTime: data.leadTime } : {}),
        ...(data.shippingScope !== undefined
          ? { shippingScope: data.shippingScope }
          : {}),
        ...(data.status !== undefined ? { status: data.status } : {}),
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        currency: { select: { id: true, code: true, symbol: true } },
      },
    });

    return NextResponse.json({ listing: updated });
  } catch (err) {
    console.error("PATCH /api/listings/[id] error:", err);
    return jsonError("Failed to update listing", 500);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.listing.findUnique({
    where: { id },
    include: { business: { select: { ownerId: true } } },
  });
  if (!existing) return jsonError("Listing not found", 404);

  if (existing.business.ownerId !== auth.user.id && auth.user.role !== "ADMIN") {
    return jsonError("You do not have permission to delete this listing", 403);
  }

  try {
    await prisma.listing.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/listings/[id] error:", err);
    return jsonError("Failed to delete listing", 500);
  }
}

