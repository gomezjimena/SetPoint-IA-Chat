import { ApiError, request } from "@/lib/chat-client";
import type { Modality } from "@/types/chat";

export type AdminStats = {
  users: number;
  admins: number;
  conversations: number;
  messages: number;
  messagesWeek: number;
  usersWeek: number;
  modalities: Record<Modality, number>;
};

export type AdminUser = {
  id: string;
  email: string;
  name: string | null;
  role: "ADMIN" | "USER";
  createdAt: string;
  _count: { conversations: number };
};

export type AssistantSettings = {
  name: string;
  systemPrompt: string;
  temperature: number;
  updatedAt: string;
};

export const adminApi = {
  stats: () => request<{ stats: AdminStats }>("/api/admin/stats"),
  users: () => request<{ users: AdminUser[] }>("/api/admin/users"),
  setRole: (id: string, role: "ADMIN" | "USER") =>
    request<{ user: { id: string; role: "ADMIN" | "USER" } }>(`/api/admin/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    }),
  deleteUser: (id: string) => request<{ ok: true }>(`/api/admin/users/${id}`, { method: "DELETE" }),
  getSettings: () => request<{ settings: AssistantSettings }>("/api/admin/settings"),
  saveSettings: (s: { name: string; systemPrompt: string; temperature: number }) =>
    request<{ settings: AssistantSettings }>("/api/admin/settings", {
      method: "PUT",
      body: JSON.stringify(s),
    }),
  resetSettings: () => request<{ settings: AssistantSettings }>("/api/admin/settings", { method: "DELETE" }),
};

// Devuelve el mensaje a mostrar; si la sesión o el rol ya no valen, saca al usuario del panel.
export function handleAdminError(e: unknown): string {
  if (e instanceof ApiError && e.status === 401) {
    window.location.assign("/login");
    return "";
  }
  if (e instanceof ApiError && e.status === 403) {
    window.location.assign("/chat");
    return "";
  }
  return e instanceof Error ? e.message : "Ocurrió un error inesperado.";
}