import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { jsonError } from "@/lib/api";

export async function GET() {
  try {
    await requireAdmin();
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [users, admins, conversations, messages, byModality, messagesWeek, usersWeek] =
      await Promise.all([
        prisma.profile.count(),
        prisma.profile.count({ where: { role: "ADMIN" } }),
        prisma.conversation.count(),
        prisma.message.count(),
        prisma.conversation.groupBy({ by: ["modality"], _count: { _all: true } }),
        prisma.message.count({ where: { createdAt: { gte: since } } }),
        prisma.profile.count({ where: { createdAt: { gte: since } } }),
      ]);

    const modalities = { INDOOR: 0, BEACH: 0, COMPARE: 0 };
    for (const row of byModality) modalities[row.modality] = row._count._all;

    return NextResponse.json({
      stats: { users, admins, conversations, messages, messagesWeek, usersWeek, modalities },
    });
  } catch (error) {
    return jsonError(error);
  }
}