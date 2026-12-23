import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAuth } from "@/lib/api";

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.review.findUnique({ where: { id } });
  if (!existing) return jsonError("Review not found", 404);

  if (existing.authorId !== auth.user.id && auth.user.role !== "ADMIN") {
    return jsonError("You do not have permission to delete this review", 403);
  }

  try {
    await prisma.review.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/reviews/[id] error:", err);
    return jsonError("Failed to delete review", 500);
  }
}

