import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getPrismaErrorCode,
  jsonError,
  parseJsonBody,
  requireAdmin,
  validationErrorResponse,
} from "@/lib/api";
import { currencySchema } from "@/lib/validators";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const body = await parseJsonBody(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = currencySchema.partial().safeParse(body);
  if (!parsed.success) return validationErrorResponse(parsed.error);

  try {
    const existing = await prisma.currency.findUnique({ where: { id } });
    if (!existing) return jsonError("Currency not found", 404);

    const currency = await prisma.currency.update({
      where: { id },
      data: parsed.data,
    });

    return NextResponse.json({ currency });
  } catch (err) {
    if (getPrismaErrorCode(err) === "P2002") {
      return jsonError("Currency code already exists", 409);
    }
    console.error("PATCH /api/currencies/[id] error:", err);
    return jsonError("Failed to update currency", 500);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { id } = await context.params;

  try {
    const existing = await prisma.currency.findUnique({
      where: { id },
      include: { _count: { select: { listings: true } } },
    });
    if (!existing) return jsonError("Currency not found", 404);
    if (existing._count.listings > 0) {
      return jsonError(
        "Cannot delete a currency currently used by listings",
        409
      );
    }

    await prisma.currency.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/currencies/[id] error:", err);
    return jsonError("Failed to delete currency", 500);
  }
}

