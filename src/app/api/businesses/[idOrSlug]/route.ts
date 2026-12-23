import { NextResponse } from "next/server";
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
  parseBusinessTypes,
  serializeBusinessTypes,
} from "@/lib/slug";
import { businessUpdateSchema } from "@/lib/validators";
import { isTestDataEnabled, testDataFilter } from "@/lib/test-data";

type RouteContext = { params: Promise<{ idOrSlug: string }> };

async function findBusiness(idOrSlug: string) {
  return prisma.business.findFirst({
    where: {
      OR: [{ id: idOrSlug }, { slug: idOrSlug }],
    },
  });
}

export async function GET(_request: Request, context: RouteContext) {
  const { idOrSlug } = await context.params;

  try {
    const td = testDataFilter();
    const business = await prisma.business.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      include: {
        owner: { select: { id: true, name: true } },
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
          include: {
            author: { select: { id: true, name: true } },
          },
        },
        _count: {
          select: {
            listings: { where: { status: "ACTIVE", ...td } },
            reviews: { where: { ...td } },
          },
        },
      },
    });

    if (!business) return jsonError("Business not found", 404);
    if (business.isTestData && !isTestDataEnabled()) {
      return jsonError("Business not found", 404);
    }

    if (business.status !== "ACTIVE") {
      const user = await getSessionUser();
      if (!user || (user.id !== business.ownerId && user.role !== "ADMIN")) {
        return jsonError("Business not found", 404);
      }
    }

    const avgRating =
      business.reviews.length > 0
        ? Number(
            (
              business.reviews.reduce((sum, r) => sum + r.rating, 0) /
              business.reviews.length
            ).toFixed(2)
          )
        : null;

    const categoryIds = Array.from(
      new Set(business.listings.map((l) => l.categoryId))
    );

    const relatedMatches =
      categoryIds.length > 0
        ? await prisma.listing.findMany({
            where: {
              status: "ACTIVE",
              businessId: { not: business.id },
              categoryId: { in: categoryIds },
              business: { status: "ACTIVE" },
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
          })
        : [];

    return NextResponse.json({
      business: {
        ...business,
        businessTypes: parseBusinessTypes(business.businessTypes),
        avgRating,
        reviewCount: business._count.reviews,
        listingCount: business._count.listings,
      },
      relatedMatches,
    });
  } catch (err) {
    console.error("GET /api/businesses/[idOrSlug] error:", err);
    return jsonError("Failed to load business", 500);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { idOrSlug } = await context.params;
  const existing = await findBusiness(idOrSlug);
  if (!existing) return jsonError("Business not found", 404);

  const isAdmin = auth.user.role === "ADMIN";
  if (existing.ownerId !== auth.user.id && !isAdmin) {
    return jsonError("You do not have permission to edit this business", 403);
  }

  const body = await parseJsonBody(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = businessUpdateSchema.safeParse(body);
  if (!parsed.success) return validationErrorResponse(parsed.error);

  const data = parsed.data;

  try {
    const updated = await prisma.business.update({
      where: { id: existing.id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.tagline !== undefined ? { tagline: data.tagline } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.logoUrl !== undefined ? { logoUrl: safeUrl(data.logoUrl) } : {}),
        ...(data.coverUrl !== undefined ? { coverUrl: safeUrl(data.coverUrl) } : {}),
        ...(data.businessTypes !== undefined
          ? { businessTypes: serializeBusinessTypes(data.businessTypes) }
          : {}),
        ...(data.yearEstablished !== undefined
          ? { yearEstablished: data.yearEstablished }
          : {}),
        ...(data.companySize !== undefined ? { companySize: data.companySize } : {}),
        ...(data.contactPerson !== undefined ? { contactPerson: data.contactPerson } : {}),
        ...(data.contactRole !== undefined ? { contactRole: data.contactRole } : {}),
        ...(data.phone !== undefined ? { phone: data.phone } : {}),
        ...(data.email !== undefined ? { email: data.email } : {}),
        ...(data.website !== undefined ? { website: safeUrl(data.website) } : {}),
        ...(data.whatsapp !== undefined ? { whatsapp: data.whatsapp } : {}),
        ...(data.addressLine !== undefined ? { addressLine: data.addressLine } : {}),
        ...(data.city !== undefined ? { city: data.city } : {}),
        ...(data.stateRegion !== undefined ? { stateRegion: data.stateRegion } : {}),
        ...(data.postalCode !== undefined ? { postalCode: data.postalCode } : {}),
        ...(data.country !== undefined ? { country: data.country } : {}),
        ...(data.timezone !== undefined ? { timezone: data.timezone } : {}),
        ...(data.businessHours !== undefined ? { businessHours: data.businessHours } : {}),
        ...(data.taxId !== undefined ? { taxId: data.taxId } : {}),
        ...(data.certifications !== undefined ? { certifications: data.certifications } : {}),
        ...(data.paymentTerms !== undefined ? { paymentTerms: data.paymentTerms } : {}),
        ...(data.shippingTerms !== undefined ? { shippingTerms: data.shippingTerms } : {}),
        ...(isAdmin && data.isVerified !== undefined
          ? { isVerified: data.isVerified }
          : {}),
        ...(isAdmin && data.isFeatured !== undefined
          ? { isFeatured: data.isFeatured }
          : {}),
        ...(isAdmin && data.status !== undefined ? { status: data.status } : {}),
      },
    });

    return NextResponse.json({
      business: {
        ...updated,
        businessTypes: parseBusinessTypes(updated.businessTypes),
      },
    });
  } catch (err) {
    console.error("PATCH /api/businesses/[idOrSlug] error:", err);
    return jsonError("Failed to update business", 500);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { idOrSlug } = await context.params;
  const existing = await findBusiness(idOrSlug);
  if (!existing) return jsonError("Business not found", 404);

  if (existing.ownerId !== auth.user.id && auth.user.role !== "ADMIN") {
    return jsonError("You do not have permission to delete this business", 403);
  }

  try {
    await prisma.business.delete({ where: { id: existing.id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/businesses/[idOrSlug] error:", err);
    return jsonError("Failed to delete business", 500);
  }
}

