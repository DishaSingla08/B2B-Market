import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import {
  jsonError,
  parseJsonBody,
  requireAuth,
  safeUrl,
  validationErrorResponse,
} from "@/lib/api";
import {
  buildUniqueSlug,
  normalizeTags,
  parseBusinessTypes,
} from "@/lib/slug";
import { listingSchema } from "@/lib/validators";
import { isTestDataEnabled } from "@/lib/test-data";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() || "";
    const type = searchParams.get("type");
    const categoryId = searchParams.get("categoryId")?.trim() || "";
    const categorySlug = searchParams.get("categorySlug")?.trim() || "";
    const currencyId = searchParams.get("currencyId")?.trim() || "";
    const country = searchParams.get("country")?.trim() || "";
    const city = searchParams.get("city")?.trim() || "";
    const businessId = searchParams.get("businessId")?.trim() || "";
    const businessType = searchParams.get("businessType")?.trim() || "";
    const verified = searchParams.get("verified");
    const mine = searchParams.get("mine") === "true";
    const statusParam = searchParams.get("status");
    const minPriceParam = searchParams.get("minPrice");
    const maxPriceParam = searchParams.get("maxPrice");
    const maxMoqParam = searchParams.get("maxMoq");
    const sort = searchParams.get("sort") || "newest";
    const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number(searchParams.get("limit") || "12") || 12)
    );

    const where: Prisma.ListingWhereInput = {};
    if (!isTestDataEnabled()) {
      where.isTestData = false;
    }

    if (mine) {
      const user = await getSessionUser();
      if (!user) return jsonError("Authentication required", 401);
      where.business = { ownerId: user.id };
    } else if (statusParam === "ALL") {
      const user = await getSessionUser();
      if (user?.role !== "ADMIN") {
        where.status = "ACTIVE";
        where.business = { status: "ACTIVE" };
      }
    } else if (
      statusParam === "ACTIVE" ||
      statusParam === "PAUSED" ||
      statusParam === "CLOSED"
    ) {
      where.status = statusParam;
    } else {
      where.status = "ACTIVE";
      where.business = { status: "ACTIVE" };
    }

    if (
      type === "PRODUCT_FOR_SALE" ||
      type === "RAW_MATERIAL_SUPPLY" ||
      type === "BUY_REQUIREMENT"
    ) {
      where.type = type;
    }

    if (categoryId) where.categoryId = categoryId;
    if (categorySlug) where.category = { slug: categorySlug };
    if (currencyId) where.currencyId = currencyId;
    if (businessId) where.businessId = businessId;

    const businessFilter: Prisma.BusinessWhereInput =
      (where.business as Prisma.BusinessWhereInput) ?? {};
    if (country) businessFilter.country = { contains: country };
    if (city) businessFilter.city = { contains: city };
    if (businessType) businessFilter.businessTypes = { contains: businessType };
    if (verified === "true") businessFilter.isVerified = true;
    if (Object.keys(businessFilter).length > 0) {
      where.business = businessFilter;
    }

    if (minPriceParam !== null && minPriceParam !== "" && !Number.isNaN(Number(minPriceParam))) {
      where.maxPrice = { gte: Number(minPriceParam) };
    }
    if (maxPriceParam !== null && maxPriceParam !== "" && !Number.isNaN(Number(maxPriceParam))) {
      where.minPrice = { lte: Number(maxPriceParam) };
    }
    if (maxMoqParam !== null && maxMoqParam !== "" && !Number.isNaN(Number(maxMoqParam))) {
      where.moq = { lte: Number(maxMoqParam) };
    }

    if (q) {
      where.OR = [
        { title: { contains: q } },
        { description: { contains: q } },
        { specifications: { contains: q } },
        { tags: { contains: q } },
        { business: { name: { contains: q } } },
        { category: { name: { contains: q } } },
      ];
    }

    let orderBy: Prisma.ListingOrderByWithRelationInput = { createdAt: "desc" };
    if (sort === "oldest") orderBy = { createdAt: "asc" };
    else if (sort === "price_asc") orderBy = { minPrice: "asc" };
    else if (sort === "price_desc") orderBy = { maxPrice: "desc" };
    else if (sort === "moq_asc") orderBy = { moq: "asc" };
    else if (sort === "title_asc") orderBy = { title: "asc" };

    const [total, rows] = await Promise.all([
      prisma.listing.count({ where }),
      prisma.listing.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          business: {
            select: {
              id: true,
              name: true,
              slug: true,
              logoUrl: true,
              city: true,
              stateRegion: true,
              country: true,
              businessTypes: true,
              isVerified: true,
            },
          },
          category: { select: { id: true, name: true, slug: true } },
          currency: { select: { id: true, code: true, name: true, symbol: true } },
        },
      }),
    ]);

    const listings = rows.map((item) => ({
      ...item,
      business: {
        ...item.business,
        businessTypes: parseBusinessTypes(item.business.businessTypes),
      },
    }));

    return NextResponse.json({
      listings,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    console.error("GET /api/listings error:", err);
    return jsonError("Failed to load listings", 500);
  }
}

export async function POST(request: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const body = await parseJsonBody(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = listingSchema.safeParse(body);
  if (!parsed.success) return validationErrorResponse(parsed.error);

  const data = parsed.data;

  try {
    const [business, category, currency] = await Promise.all([
      prisma.business.findUnique({ where: { id: data.businessId } }),
      prisma.category.findUnique({ where: { id: data.categoryId } }),
      prisma.currency.findUnique({ where: { id: data.currencyId } }),
    ]);

    if (!business) return jsonError("Business not found", 404);
    if (business.ownerId !== auth.user.id && auth.user.role !== "ADMIN") {
      return jsonError("You can only post listings for your own business", 403);
    }
    if (!category) return jsonError("Selected category not found", 404);
    if (!currency) return jsonError("Selected currency not found", 404);

    const slug = buildUniqueSlug(
      data.title,
      randomBytes(3).toString("hex")
    );

    const listing = await prisma.listing.create({
      data: {
        businessId: data.businessId,
        categoryId: data.categoryId,
        currencyId: data.currencyId,
        type: data.type,
        title: data.title,
        slug,
        description: data.description,
        specifications: data.specifications,
        tags: normalizeTags(data.tags),
        imageUrl: safeUrl(data.imageUrl),
        unit: data.unit,
        minPrice: data.minPrice ?? null,
        maxPrice: data.maxPrice ?? null,
        moq: data.moq ?? null,
        leadTime: data.leadTime,
        shippingScope: data.shippingScope,
        status: data.status ?? "ACTIVE",
      },
      include: {
        business: {
          select: { id: true, name: true, slug: true, city: true, country: true },
        },
        category: { select: { id: true, name: true, slug: true } },
        currency: { select: { id: true, code: true, symbol: true } },
      },
    });

    return NextResponse.json({ listing }, { status: 201 });
  } catch (err) {
    console.error("POST /api/listings error:", err);
    return jsonError("Failed to create listing", 500);
  }
}

