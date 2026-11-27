import { prisma } from "@/lib/prisma";
import { DEFAULT_SYSTEM_PROMPT } from "@/lib/ai/system-prompt";

export async function getAssistantSettings() {
  return prisma.assistantSettings.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, systemPrompt: DEFAULT_SYSTEM_PROMPT },
  });
}