import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  jsonError,
  parseJsonBody,
  requireAuth,
  validationErrorResponse,
} from "@/lib/api";
import { inquiryUpdateSchema } from "@/lib/validators";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.inquiry.findUnique({
    where: { id },
    include: { recipientBusiness: { select: { ownerId: true } } },
  });
  if (!existing) return jsonError("Inquiry not found", 404);

  const isRecipient = existing.recipientBusiness.ownerId === auth.user.id;
  const isSender = existing.senderId === auth.user.id;
  const isAdmin = auth.user.role === "ADMIN";

  if (!isRecipient && !isSender && !isAdmin) {
    return jsonError("You do not have permission to update this inquiry", 403);
  }

  const body = await parseJsonBody(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = inquiryUpdateSchema.safeParse(body);
  if (!parsed.success) return validationErrorResponse(parsed.error);

  const { status, replyMessage } = parsed.data;

  if (replyMessage && !isRecipient && !isAdmin) {
    return jsonError("Only the recipient business can post a reply", 403);
  }

  if (isSender && !isRecipient && !isAdmin && status && status !== "CLOSED") {
    return jsonError("Senders can only close their inquiry", 403);
  }

  try {
    const updated = await prisma.inquiry.update({
      where: { id },
      data: {
        ...(replyMessage !== undefined
          ? {
              replyMessage,
              repliedAt: replyMessage ? new Date() : null,
              status: status ?? (replyMessage ? "REPLIED" : existing.status),
            }
          : status !== undefined
          ? { status }
          : {}),
      },
    });

    return NextResponse.json({ inquiry: updated });
  } catch (err) {
    console.error("PATCH /api/inquiries/[id] error:", err);
    return jsonError("Failed to update inquiry", 500);
  }
}

