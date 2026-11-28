import { GoogleGenAI } from "@google/genai";
import { AIError, type GenerateParams } from "@/lib/ai/types";

const TIMEOUT_MS = 40_000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new AIError(`Gemini no respondió en ${ms / 1000} s`)),
      ms
    );
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

export async function generateWithGemini({
  systemPrompt,
  history,
  temperature,
}: GenerateParams): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new AIError("Falta GEMINI_API_KEY en el servidor");

  const model = process.env.GEMINI_MODEL ?? "gemini-3.8-flash";
  const ai = new GoogleGenAI({ apiKey });
  const started = performance.now();

  try {
    const response = await withTimeout(
      ai.models.generateContent({
        model,
        contents: history.map((turn) => ({
          role: turn.role === "ASSISTANT" ? "model" : "user",
          parts: [{ text: turn.content }],
        })),
        config: { systemInstruction: systemPrompt, temperature, maxOutputTokens: 2048 },
      }),
      TIMEOUT_MS
    );

    const text = response.text?.trim();
    if (!text) throw new AIError("El modelo devolvió una respuesta vacía");

    console.log(`Gemini (${model}) respondió en ${((performance.now() - started) / 1000).toFixed(1)} s`);
    return text;
  } catch (error) {
    console.error(
      `Error de Gemini (${model}) tras ${((performance.now() - started) / 1000).toFixed(1)} s:`,
      error
    );
    if (error instanceof AIError) throw error;
    throw new AIError("No se pudo obtener respuesta del modelo");
  }
}