import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { HttpError, requireAdmin } from "@/lib/auth";
import { jsonError } from "@/lib/api";
import { isUuid } from "@/lib/validation";
import { createAdminClient } from "@/lib/supabase/admin";

type Ctx = { params: Promise<{ id: string }> };

async function getTarget(id: string) {
  if (!isUuid(id)) throw new HttpError(404, "Usuario no encontrado");
  const target = await prisma.profile.findUnique({ where: { id } });
  if (!target) throw new HttpError(404, "Usuario no encontrado");
  return target;
}

export async function PATCH(request: Request, { params }: Ctx) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;
    const target = await getTarget(id);

    if (target.id === admin.id) throw new HttpError(400, "No puedes cambiar tu propio rol.");

    const body = await request.json().catch(() => null);
    const role = body?.role;
    if (role !== "ADMIN" && role !== "USER") throw new HttpError(400, "Rol no válido.");

    const user = await prisma.profile.update({
      where: { id },
      data: { role },
      select: { id: true, email: true, name: true, role: true },
    });
    return NextResponse.json({ user });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request: Request, { params }: Ctx) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;
    const target = await getTarget(id);

    if (target.id === admin.id) throw new HttpError(400, "No puedes eliminar tu propia cuenta.");

    // Primero se elimina el acceso (Supabase Auth) y luego el perfil con sus chats (cascada).
    const { error } = await createAdminClient().auth.admin.deleteUser(id);
    if (error) throw new HttpError(502, "No se pudo eliminar la cuenta de acceso. Inténtalo de nuevo.");
    await prisma.profile.deleteMany({ where: { id } });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}