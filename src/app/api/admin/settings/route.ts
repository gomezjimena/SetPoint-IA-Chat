import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { HttpError, requireAdmin } from "@/lib/auth";
import { jsonError } from "@/lib/api";
import { getAssistantSettings } from "@/lib/settings";
import { DEFAULT_SYSTEM_PROMPT } from "@/lib/ai/system-prompt";

const select = { name: true, systemPrompt: true, temperature: true, updatedAt: true } as const;

export async function GET() {
  try {
    await requireAdmin();
    const s = await getAssistantSettings();
    return NextResponse.json({
      settings: { name: s.name, systemPrompt: s.systemPrompt, temperature: s.temperature, updatedAt: s.updatedAt },
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PUT(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json().catch(() => null);

    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const systemPrompt = typeof body?.systemPrompt === "string" ? body.systemPrompt.trim() : "";
    const temperature = typeof body?.temperature === "number" ? body.temperature : NaN;

    if (name.length < 1 || name.length > 60) {
      throw new HttpError(400, "El nombre debe tener entre 1 y 60 caracteres.");
    }
    if (systemPrompt.length < 50 || systemPrompt.length > 8000) {
      throw new HttpError(400, "El System Prompt debe tener entre 50 y 8000 caracteres.");
    }
    if (!Number.isFinite(temperature) || temperature < 0 || temperature > 2) {
      throw new HttpError(400, "La temperatura debe estar entre 0 y 2.");
    }

    const settings = await prisma.assistantSettings.upsert({
      where: { id: 1 },
      update: { name, systemPrompt, temperature },
      create: { id: 1, name, systemPrompt, temperature },
      select,
    });
    return NextResponse.json({ settings });
  } catch (error) {
    return jsonError(error);
  }
}

// DELETE = restaurar los valores originales del asistente.
export async function DELETE() {
  try {
    await requireAdmin();
    const defaults = { name: "SetPoint AI", systemPrompt: DEFAULT_SYSTEM_PROMPT, temperature: 0.7 };
    const settings = await prisma.assistantSettings.upsert({
      where: { id: 1 },
      update: defaults,
      create: { id: 1, ...defaults },
      select,
    });
    return NextResponse.json({ settings });
  } catch (error) {
    return jsonError(error);
  }
}