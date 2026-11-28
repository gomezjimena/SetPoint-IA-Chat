import { generateMock } from "@/lib/ai/mock";
import { generateWithGemini } from "@/lib/ai/gemini";
import type { GenerateParams } from "@/lib/ai/types";

export { AIError } from "@/lib/ai/types";
export type { ChatTurn } from "@/lib/ai/types";

export async function generateReply(params: GenerateParams): Promise<string> {
  return process.env.AI_MODE === "gemini" ? generateWithGemini(params) : generateMock(params);
}