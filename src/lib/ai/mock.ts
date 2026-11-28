import type { GenerateParams } from "@/lib/ai/types";

export async function generateMock({ history }: GenerateParams): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, 900));
  const last = history[history.length - 1]?.content ?? "";
  const preview = last.length > 80 ? `${last.slice(0, 80)}…` : last;
  return `🏐 Respuesta simulada. Recibí tu pregunta: «${preview}». Cuando se active Gemini, aquí verás la respuesta real de SetPoint AI.`;
}