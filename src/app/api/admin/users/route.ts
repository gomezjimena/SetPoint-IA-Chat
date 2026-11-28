import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { jsonError } from "@/lib/api";

export async function GET() {
  try {
    await requireAdmin();
    const users = await prisma.profile.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        _count: { select: { conversations: true } },
      },
    });
    return NextResponse.json({ users });
  } catch (error) {
    return jsonError(error);
  }
}