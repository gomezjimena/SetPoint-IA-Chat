import type { ConversationItem, MessageItem, Modality } from "@/types/chat";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

export async function request<T>(url: string, init?: RequestInit, timeoutMs = 65_000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") {
      throw new ApiError(0, "La respuesta está tardando demasiado. Inténtalo de nuevo.");
    }
    throw new ApiError(0, "No pudimos conectar con el servidor. Revisa tu conexión.");
  } finally {
    clearTimeout(timer);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data?.error ?? "Ocurrió un error inesperado.");
  return data as T;
}

export const chatApi = {
  createConversation: (modality: Modality) =>
    request<{ conversation: ConversationItem }>("/api/conversations", {
      method: "POST",
      body: JSON.stringify({ modality }),
    }),

  getConversation: (id: string) =>
    request<{ conversation: { id: string; title: string; modality: Modality }; messages: MessageItem[] }>(
      `/api/conversations/${id}`
    ),

  updateModality: (id: string, modality: Modality) =>
    request<{ conversation: ConversationItem }>(`/api/conversations/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ modality }),
    }),

  deleteConversation: (id: string) =>
    request<{ ok: true }>(`/api/conversations/${id}`, { method: "DELETE" }),

  sendMessage: (id: string, content: string) =>
    request<{ userMessage: MessageItem; assistantMessage: MessageItem; title: string }>(
      `/api/conversations/${id}/messages`,
      { method: "POST", body: JSON.stringify({ content }) }
    ),
};