import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function getCurrentProfile() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  return prisma.profile.findUnique({ where: { id: user.id } });
}

export async function requireUser() {
  const profile = await getCurrentProfile();
  if (!profile) throw new HttpError(401, "No autenticado");
  return profile;
}

export async function requireAdmin() {
  const profile = await requireUser();
  if (profile.role !== "ADMIN") throw new HttpError(403, "No tienes permisos para esta acción");
  return profile;
}