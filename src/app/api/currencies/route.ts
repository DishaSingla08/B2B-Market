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
import { testDataFilter } from "@/lib/test-data";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get("all") === "true";

    const td = testDataFilter();
    const currencies = await prisma.currency.findMany({
      where: includeInactive ? { ...td } : { isActive: true, ...td },
      orderBy: { code: "asc" },
      include: {
        _count: { select: { listings: { where: { ...td } } } },
      },
    });

    return NextResponse.json({ currencies });
  } catch (err) {
    console.error("GET /api/currencies error:", err);
    return jsonError("Failed to load currencies", 500);
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const body = await parseJsonBody(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = currencySchema.safeParse(body);
  if (!parsed.success) return validationErrorResponse(parsed.error);

  try {
    const currency = await prisma.currency.create({
      data: {
        code: parsed.data.code,
        name: parsed.data.name,
        symbol: parsed.data.symbol,
        isActive: parsed.data.isActive ?? true,
      },
    });

    return NextResponse.json({ currency }, { status: 201 });
  } catch (err) {
    if (getPrismaErrorCode(err) === "P2002") {
      return jsonError("Currency code already exists", 409);
    }
    console.error("POST /api/currencies error:", err);
    return jsonError("Failed to create currency", 500);
  }
}

