import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import {
  getPrismaErrorCode,
  jsonError,
  parseJsonBody,
  requireAuth,
  safeUrl,
  validationErrorResponse,
} from "@/lib/api";
import {
  buildUniqueSlug,
  parseBusinessTypes,
  serializeBusinessTypes,
} from "@/lib/slug";
import { businessSchema } from "@/lib/validators";
import { isTestDataEnabled } from "@/lib/test-data";

function formatBusiness<
  T extends {
    businessTypes: string;
    reviews?: Array<{ rating: number }>;
    _count?: { listings: number; reviews: number };
  }
>(b: T) {
  const ratings = b.reviews ?? [];
  const reviewCount = b._count?.reviews ?? ratings.length;
  const avgRating =
    ratings.length > 0
      ? Number(
          (
            ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
          ).toFixed(2)
        )
      : null;

  const { reviews: _ignored, ...rest } = b;
  return {
    ...rest,
    businessTypes: parseBusinessTypes(b.businessTypes),
    avgRating,
    reviewCount,
    listingCount: b._count?.listings ?? 0,
  };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() || "";
    const country = searchParams.get("country")?.trim() || "";
    const city = searchParams.get("city")?.trim() || "";
    const businessType = searchParams.get("businessType")?.trim() || "";
    const verified = searchParams.get("verified");
    const featured = searchParams.get("featured");
    const mine = searchParams.get("mine") === "true";
    const statusParam = searchParams.get("status");
    const sort = searchParams.get("sort") || "newest";
    const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number(searchParams.get("limit") || "12") || 12)
    );

    const where: Prisma.BusinessWhereInput = {};
    if (!isTestDataEnabled()) {
      where.isTestData = false;
    }

    if (mine) {
      const user = await getSessionUser();
      if (!user) return jsonError("Authentication required", 401);
      where.ownerId = user.id;
    } else if (statusParam === "ALL") {
      const user = await getSessionUser();
      if (!user || user.role !== "ADMIN") {
        where.status = "ACTIVE";
      }
    } else if (
      statusParam === "ACTIVE" ||
      statusParam === "PENDING" ||
      statusParam === "SUSPENDED"
    ) {
      const user = await getSessionUser();
      if (statusParam !== "ACTIVE" && (!user || user.role !== "ADMIN")) {
        where.status = "ACTIVE";
      } else {
        where.status = statusParam;
      }
    } else {
      where.status = "ACTIVE";
    }

    if (q) {
      where.OR = [
        { name: { contains: q } },
        { tagline: { contains: q } },
        { description: { contains: q } },
        { city: { contains: q } },
        { country: { contains: q } },
        { businessTypes: { contains: q } },
        {
          listings: {
            some: {
              status: "ACTIVE",
              OR: [
                { title: { contains: q } },
                { tags: { contains: q } },
                { description: { contains: q } },
              ],
            },
          },
        },
      ];
    }

    if (country) where.country = { contains: country };
    if (city) where.city = { contains: city };
    if (businessType) where.businessTypes = { contains: businessType };
    if (verified === "true") where.isVerified = true;
    if (featured === "true") where.isFeatured = true;

    let orderBy: Prisma.BusinessOrderByWithRelationInput = { createdAt: "desc" };
    if (sort === "name_asc") orderBy = { name: "asc" };
    else if (sort === "name_desc") orderBy = { name: "desc" };
    else if (sort === "oldest") orderBy = { createdAt: "asc" };
    else if (sort === "verified_first") orderBy = { isVerified: "desc" };

    const total = await prisma.business.count({ where });
    let businesses: ReturnType<typeof formatBusiness>[];

    if (sort === "rating") {
      const allRows = await prisma.business.findMany({
        where,
        orderBy: { createdAt: "desc" },
        include: {
          reviews: { select: { rating: true } },
          _count: {
            select: {
              listings: { where: { status: "ACTIVE" } },
              reviews: true,
            },
          },
        },
      });
      businesses = allRows
        .map(formatBusiness)
        .sort((a, b) => {
          const diff = (b.avgRating ?? -1) - (a.avgRating ?? -1);
          return diff !== 0 ? diff : b.reviewCount - a.reviewCount;
        })
        .slice((page - 1) * limit, page * limit);
    } else {
      const rows = await prisma.business.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          reviews: { select: { rating: true } },
          _count: {
            select: {
              listings: { where: { status: "ACTIVE" } },
              reviews: true,
            },
          },
        },
      });
      businesses = rows.map(formatBusiness);
    }

    return NextResponse.json({
      businesses,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    console.error("GET /api/businesses error:", err);
    return jsonError("Failed to load businesses", 500);
  }
}

export async function POST(request: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const body = await parseJsonBody(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = businessSchema.safeParse(body);
  if (!parsed.success) return validationErrorResponse(parsed.error);

  const data = parsed.data;
  const slug = buildUniqueSlug(
    data.name,
    randomBytes(3).toString("hex")
  );

  try {
    const business = await prisma.business.create({
      data: {
        ownerId: auth.user.id,
        name: data.name,
        slug,
        tagline: data.tagline,
        description: data.description,
        logoUrl: safeUrl(data.logoUrl),
        coverUrl: safeUrl(data.coverUrl),
        businessTypes: serializeBusinessTypes(data.businessTypes),
        yearEstablished: data.yearEstablished ?? null,
        companySize: data.companySize,
        contactPerson: data.contactPerson,
        contactRole: data.contactRole,
        phone: data.phone,
        email: data.email,
        website: safeUrl(data.website),
        whatsapp: data.whatsapp,
        addressLine: data.addressLine,
        city: data.city,
        stateRegion: data.stateRegion,
        postalCode: data.postalCode,
        country: data.country,
        timezone: data.timezone,
        businessHours: data.businessHours,
        taxId: data.taxId,
        certifications: data.certifications,
        paymentTerms: data.paymentTerms,
        shippingTerms: data.shippingTerms,
        status: "ACTIVE",
        isVerified: false,
        isFeatured: false,
      },
      include: {
        reviews: { select: { rating: true } },
        _count: { select: { listings: true, reviews: true } },
      },
    });

    return NextResponse.json(
      { business: formatBusiness(business) },
      { status: 201 }
    );
  } catch (err) {
    if (getPrismaErrorCode(err) === "P2002") {
      return jsonError("A business with a conflicting slug already exists", 409);
    }
    console.error("POST /api/businesses error:", err);
    return jsonError("Failed to create business", 500);
  }
}

