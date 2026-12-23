import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getPrismaErrorCode,
  jsonError,
  parseJsonBody,
  requireAuth,
  validationErrorResponse,
} from "@/lib/api";
import { parseBusinessTypes } from "@/lib/slug";
import { bookmarkCreateSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const bookmarks = await prisma.bookmark.findMany({
      where: { userId: auth.user.id },
      orderBy: { createdAt: "desc" },
      include: {
        business: {
          select: {
            id: true,
            name: true,
            slug: true,
            city: true,
            country: true,
            businessTypes: true,
            isVerified: true,
          },
        },
        listing: {
          include: {
            business: { select: { id: true, name: true, slug: true, city: true, country: true } },
            category: { select: { id: true, name: true, slug: true } },
            currency: { select: { id: true, code: true, symbol: true } },
          },
        },
      },
    });

    const formatted = bookmarks.map((bm) => ({
      ...bm,
      business: bm.business
        ? {
            ...bm.business,
            businessTypes: parseBusinessTypes(bm.business.businessTypes),
          }
        : null,
    }));

    return NextResponse.json({ bookmarks: formatted });
  } catch (err) {
    console.error("GET /api/bookmarks error:", err);
    return jsonError("Failed to load bookmarks", 500);
  }
}

export async function POST(request: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const body = await parseJsonBody(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = bookmarkCreateSchema.safeParse(body);
  if (!parsed.success) return validationErrorResponse(parsed.error);

  const { businessId, listingId } = parsed.data;

  try {
    if (businessId) {
      const exists = await prisma.business.findUnique({ where: { id: businessId } });
      if (!exists) return jsonError("Business not found", 404);
      const existing = await prisma.bookmark.findUnique({
        where: { userId_businessId: { userId: auth.user.id, businessId } },
      });
      if (existing) return NextResponse.json({ bookmark: existing });

      const bookmark = await prisma.bookmark.create({
        data: { userId: auth.user.id, businessId },
      });
      return NextResponse.json({ bookmark }, { status: 201 });
    }

    if (listingId) {
      const exists = await prisma.listing.findUnique({ where: { id: listingId } });
      if (!exists) return jsonError("Listing not found", 404);
      const existing = await prisma.bookmark.findUnique({
        where: { userId_listingId: { userId: auth.user.id, listingId } },
      });
      if (existing) return NextResponse.json({ bookmark: existing });

      const bookmark = await prisma.bookmark.create({
        data: { userId: auth.user.id, listingId },
      });
      return NextResponse.json({ bookmark }, { status: 201 });
    }

    return jsonError("Provide businessId or listingId", 400);
  } catch (err) {
    if (getPrismaErrorCode(err) === "P2002") {
      return jsonError("Already bookmarked", 409);
    }
    console.error("POST /api/bookmarks error:", err);
    return jsonError("Failed to save bookmark", 500);
  }
}

