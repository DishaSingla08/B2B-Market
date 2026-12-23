import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  jsonError,
  parseJsonBody,
  requireAuth,
  validationErrorResponse,
} from "@/lib/api";
import { reviewCreateSchema } from "@/lib/validators";
import { testDataFilter } from "@/lib/test-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const businessId = searchParams.get("businessId")?.trim();

  if (!businessId) {
    return jsonError("businessId query parameter is required", 400);
  }

  try {
    const reviews = await prisma.review.findMany({
      where: { businessId, ...testDataFilter() },
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { id: true, name: true } },
      },
    });

    const avgRating =
      reviews.length > 0
        ? Number(
            (
              reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
            ).toFixed(2)
          )
        : null;

    return NextResponse.json({
      reviews,
      avgRating,
      reviewCount: reviews.length,
    });
  } catch (err) {
    console.error("GET /api/reviews error:", err);
    return jsonError("Failed to load reviews", 500);
  }
}

export async function POST(request: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const body = await parseJsonBody(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = reviewCreateSchema.safeParse(body);
  if (!parsed.success) return validationErrorResponse(parsed.error);

  const { businessId, rating, title, comment } = parsed.data;

  try {
    const business = await prisma.business.findUnique({
      where: { id: businessId },
    });
    if (!business || business.status !== "ACTIVE") {
      return jsonError("Business not found", 404);
    }
    if (business.ownerId === auth.user.id) {
      return jsonError("You cannot review your own business", 400);
    }

    const review = await prisma.review.upsert({
      where: {
        businessId_authorId: {
          businessId,
          authorId: auth.user.id,
        },
      },
      update: { rating, title, comment },
      create: {
        businessId,
        authorId: auth.user.id,
        rating,
        title,
        comment,
      },
      include: {
        author: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    console.error("POST /api/reviews error:", err);
    return jsonError("Failed to save review", 500);
  }
}

