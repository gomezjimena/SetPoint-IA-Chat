import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { HttpError, requireUser } from "@/lib/auth";
import { jsonError } from "@/lib/api";
import { getOwnedConversation } from "@/lib/conversations";
import { getAssistantSettings } from "@/lib/settings";
import { buildSystemPrompt } from "@/lib/ai/system-prompt";
import { generateReply } from "@/lib/ai";
import { DEFAULT_CONVERSATION_TITLE } from "@/lib/labels";
import { MAX_CONTEXT_MESSAGES, MAX_MESSAGE_LENGTH } from "@/lib/validation";

export const maxDuration = 60;

type Ctx = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Ctx) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const conversation = await getOwnedConversation(id, user.id);

    const body = await request.json().catch(() => null);
    const content = typeof body?.content === "string" ? body.content.trim() : "";
    if (!content) throw new HttpError(400, "Escribe un mensaje antes de enviar.");
    if (content.length > MAX_MESSAGE_LENGTH) {
      throw new HttpError(400, `El mensaje no puede superar los ${MAX_MESSAGE_LENGTH} caracteres.`);
    }

    const userMessage = await prisma.message.create({
      data: { conversationId: id, role: "USER", content },
      select: { id: true, role: true, content: true, createdAt: true },
    });

    // Contexto conversacional: los últimos mensajes, en orden cronológico.
    const recent = await prisma.message.findMany({
      where: { conversationId: id },
      orderBy: { createdAt: "desc" },
      take: MAX_CONTEXT_MESSAGES,
      select: { role: true, content: true },
    });
    const history = recent.reverse();

    const settings = await getAssistantSettings();

    let reply: string;
    try {
      reply = await generateReply({
        systemPrompt: buildSystemPrompt(settings.systemPrompt, conversation.modality),
        history,
        temperature: settings.temperature,
      });
    } catch (error) {
      // Si la IA falla, se deshace el mensaje del usuario para poder reintentar sin duplicados.
      console.error(error);
      await prisma.message.delete({ where: { id: userMessage.id } });
      throw new HttpError(502, "El asistente no está disponible en este momento. Inténtalo de nuevo.");
    }

    const assistantMessage = await prisma.message.create({
      data: { conversationId: id, role: "ASSISTANT", content: reply },
      select: { id: true, role: true, content: true, createdAt: true },
    });

    const isFirstMessage = conversation.title === DEFAULT_CONVERSATION_TITLE;
    const title = isFirstMessage
      ? content.length > 50
        ? `${content.slice(0, 50).trim()}…`
        : content
      : conversation.title;

    await prisma.conversation.update({
      where: { id },
      data: { title, updatedAt: new Date() },
    });

    return NextResponse.json({ userMessage, assistantMessage, title }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}