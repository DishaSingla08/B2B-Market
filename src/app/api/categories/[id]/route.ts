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

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const body = await parseJsonBody(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = categorySchema.partial().safeParse(body);
  if (!parsed.success) return validationErrorResponse(parsed.error);

  try {
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) return jsonError("Category not found", 404);

    if (parsed.data.parentId === id) {
      return jsonError("A category cannot be its own parent", 400);
    }

    const category = await prisma.category.update({
      where: { id },
      data: {
        ...(parsed.data.name !== undefined
          ? { name: parsed.data.name, slug: slugify(parsed.data.name) }
          : {}),
        ...(parsed.data.description !== undefined
          ? { description: parsed.data.description }
          : {}),
        ...(parsed.data.parentId !== undefined
          ? { parentId: parsed.data.parentId }
          : {}),
      },
    });

    return NextResponse.json({ category });
  } catch (err) {
    if (getPrismaErrorCode(err) === "P2002") {
      return jsonError("A category with that name already exists", 409);
    }
    console.error("PATCH /api/categories/[id] error:", err);
    return jsonError("Failed to update category", 500);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { id } = await context.params;

  try {
    const existing = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { listings: true } } },
    });
    if (!existing) return jsonError("Category not found", 404);
    if (existing._count.listings > 0) {
      return jsonError(
        "Cannot delete a category that still has listings attached",
        409
      );
    }

    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/categories/[id] error:", err);
    return jsonError("Failed to delete category", 500);
  }
}

