import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  jsonError,
  parseJsonBody,
  requireAuth,
  validationErrorResponse,
} from "@/lib/api";
import { inquiryCreateSchema } from "@/lib/validators";

export async function GET(request: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const box = searchParams.get("box") || "all";
  const scope = searchParams.get("scope");

  let where: Prisma.InquiryWhereInput;
  if (scope === "admin" && auth.user.role === "ADMIN") {
    where = {};
  } else if (box === "sent") {
    where = { senderId: auth.user.id };
  } else if (box === "received") {
    where = { recipientBusiness: { ownerId: auth.user.id } };
  } else {
    where = {
      OR: [
        { senderId: auth.user.id },
        { recipientBusiness: { ownerId: auth.user.id } },
      ],
    };
  }

  try {
    const inquiries = await prisma.inquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        sender: { select: { id: true, name: true, email: true } },
        recipientBusiness: {
          select: {
            id: true,
            name: true,
            slug: true,
            ownerId: true,
            email: true,
            city: true,
            country: true,
          },
        },
        listing: { select: { id: true, title: true, type: true, unit: true } },
      },
    });

    return NextResponse.json({ inquiries });
  } catch (err) {
    console.error("GET /api/inquiries error:", err);
    return jsonError("Failed to load inquiries", 500);
  }
}

export async function POST(request: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const body = await parseJsonBody(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = inquiryCreateSchema.safeParse(body);
  if (!parsed.success) return validationErrorResponse(parsed.error);

  const data = parsed.data;

  try {
    const recipient = await prisma.business.findUnique({
      where: { id: data.recipientBusinessId },
    });
    if (!recipient || recipient.status !== "ACTIVE") {
      return jsonError("Recipient business not found", 404);
    }

    if (data.listingId) {
      const listing = await prisma.listing.findUnique({
        where: { id: data.listingId },
      });
      if (!listing || listing.businessId !== recipient.id) {
        return jsonError("Listing does not belong to this business", 400);
      }
    }

    const inquiry = await prisma.inquiry.create({
      data: {
        senderId: auth.user.id,
        recipientBusinessId: data.recipientBusinessId,
        listingId: data.listingId,
        subject: data.subject,
        message: data.message,
        quantity: data.quantity ?? null,
        targetUnit: data.targetUnit,
        contactEmail: data.contactEmail,
        contactPhone: data.contactPhone,
        status: "NEW",
      },
      include: {
        recipientBusiness: { select: { id: true, name: true, slug: true } },
        listing: { select: { id: true, title: true, type: true } },
      },
    });

    return NextResponse.json({ inquiry }, { status: 201 });
  } catch (err) {
    console.error("POST /api/inquiries error:", err);
    return jsonError("Failed to send inquiry", 500);
  }
}

