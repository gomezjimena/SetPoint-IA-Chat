import { GoogleGenAI } from "@google/genai";
import { AIError, type GenerateParams } from "@/lib/ai/types";

export async function generateWithGemini({
  systemPrompt,
  history,
  temperature,
}: GenerateParams): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new AIError("Falta GEMINI_API_KEY en el servidor");

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL ?? "gemini-3.6-flash",
      contents: history.map((turn) => ({
        role: turn.role === "ASSISTANT" ? "model" : "user",
        parts: [{ text: turn.content }],
      })),
      config: { systemInstruction: systemPrompt, temperature, maxOutputTokens: 2048 },
    });

    const text = response.text?.trim();
    if (!text) throw new AIError("El modelo devolvió una respuesta vacía");
    return text;
  } catch (error) {
    if (error instanceof AIError) throw error;
    console.error("Error de Gemini:", error);
    throw new AIError("No se pudo obtener respuesta del modelo");
  }
}