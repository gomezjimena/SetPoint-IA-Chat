import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { jsonError } from "@/lib/api";
import { parseModality } from "@/lib/validation";
import { DEFAULT_CONVERSATION_TITLE } from "@/lib/labels";

const select = { id: true, title: true, modality: true, updatedAt: true } as const;

export async function GET() {
  try {
    const user = await requireUser();
    const conversations = await prisma.conversation.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      select,
    });
    return NextResponse.json({ conversations });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json().catch(() => ({}));
    const modality = parseModality(body?.modality) ?? "INDOOR";

    const conversation = await prisma.conversation.create({
      data: { userId: user.id, modality, title: DEFAULT_CONVERSATION_TITLE },
      select,
    });
    return NextResponse.json({ conversation }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}