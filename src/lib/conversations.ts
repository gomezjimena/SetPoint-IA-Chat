import { prisma } from "@/lib/prisma";
import { HttpError } from "@/lib/auth";
import { isUuid } from "@/lib/validation";

export async function getOwnedConversation(id: string, userId: string) {
  if (!isUuid(id)) throw new HttpError(404, "Conversación no encontrada");
  const conversation = await prisma.conversation.findFirst({ where: { id, userId } });
  if (!conversation) throw new HttpError(404, "Conversación no encontrada");
  return conversation;
}