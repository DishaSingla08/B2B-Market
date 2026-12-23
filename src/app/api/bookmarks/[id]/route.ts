import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, requireAuth } from "@/lib/api";

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.bookmark.findUnique({ where: { id } });
  if (!existing) return jsonError("Bookmark not found", 404);

  if (existing.userId !== auth.user.id && auth.user.role !== "ADMIN") {
    return jsonError("You do not have permission to delete this bookmark", 403);
  }

  try {
    await prisma.bookmark.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/bookmarks/[id] error:", err);
    return jsonError("Failed to delete bookmark", 500);
  }
}

