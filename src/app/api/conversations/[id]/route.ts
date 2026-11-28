import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { HttpError, requireUser } from "@/lib/auth";
import { jsonError } from "@/lib/api";
import { getOwnedConversation } from "@/lib/conversations";
import { parseModality } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Ctx) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const conversation = await getOwnedConversation(id, user.id);
    const messages = await prisma.message.findMany({
      where: { conversationId: id },
      orderBy: { createdAt: "asc" },
      select: { id: true, role: true, content: true, createdAt: true },
    });
    return NextResponse.json({
      conversation: {
        id: conversation.id,
        title: conversation.title,
        modality: conversation.modality,
      },
      messages,
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request, { params }: Ctx) {
  try {
    const user = await requireUser();
    const { id } = await params;
    await getOwnedConversation(id, user.id);

    const body = await request.json().catch(() => ({}));
    const data: { modality?: "INDOOR" | "BEACH" | "COMPARE"; title?: string } = {};

    if (body?.modality !== undefined) {
      const modality = parseModality(body.modality);
      if (!modality) throw new HttpError(400, "Modalidad no válida");
      data.modality = modality;
    }
    if (body?.title !== undefined) {
      const title = typeof body.title === "string" ? body.title.trim() : "";
      if (!title || title.length > 80) throw new HttpError(400, "El título debe tener entre 1 y 80 caracteres");
      data.title = title;
    }
    if (Object.keys(data).length === 0) throw new HttpError(400, "No hay cambios para guardar");

    const updated = await prisma.conversation.update({
      where: { id },
      data,
      select: { id: true, title: true, modality: true, updatedAt: true },
    });
    return NextResponse.json({ conversation: updated });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request: Request, { params }: Ctx) {
  try {
    const user = await requireUser();
    const { id } = await params;
    await getOwnedConversation(id, user.id);
    await prisma.conversation.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}