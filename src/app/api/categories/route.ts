import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getPrismaErrorCode,
  jsonError,
  parseJsonBody,
  requireAdmin,
  validationErrorResponse,
} from "@/lib/api";
import { slugify } from "@/lib/slug";
import { categorySchema } from "@/lib/validators";
import { testDataFilter } from "@/lib/test-data";

export async function GET() {
  try {
    const td = testDataFilter();
    const categories = await prisma.category.findMany({
      where: { ...td },
      orderBy: { name: "asc" },
      include: {
        parent: { select: { id: true, name: true, slug: true } },
        _count: {
          select: {
            listings: { where: { status: "ACTIVE", ...td } },
          },
        },
      },
    });

    return NextResponse.json({ categories });
  } catch (err) {
    console.error("GET /api/categories error:", err);
    return jsonError("Failed to load categories", 500);
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const body = await parseJsonBody(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) return validationErrorResponse(parsed.error);

  const { name, description, parentId } = parsed.data;
  const slug = slugify(name);

  try {
    if (parentId) {
      const parent = await prisma.category.findUnique({
        where: { id: parentId },
      });
      if (!parent) return jsonError("Parent category not found", 404);
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        description,
        parentId,
      },
      include: {
        _count: { select: { listings: true } },
      },
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    if (getPrismaErrorCode(err) === "P2002") {
      return jsonError("A category with that name already exists", 409);
    }
    console.error("POST /api/categories error:", err);
    return jsonError("Failed to create category", 500);
  }
}

