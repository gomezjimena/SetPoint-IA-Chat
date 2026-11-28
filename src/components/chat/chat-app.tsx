"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Sidebar } from "@/components/chat/sidebar";
import { MessageList } from "@/components/chat/message-list";
import { Composer } from "@/components/chat/composer";
import { ModalitySwitch } from "@/components/chat/modality-switch";
import { ApiError, chatApi } from "@/lib/chat-client";
import { DEFAULT_CONVERSATION_TITLE } from "@/lib/labels";
import type { ConversationItem, MessageItem, Modality } from "@/types/chat";
import { ConfirmDialog } from "@/components/chat/confirm-dialog";

type Props = {
  user: { name: string; role: "ADMIN" | "USER" };
  initialConversations: ConversationItem[];
};

export function ChatApp({ user, initialConversations }: Props) {
  const router = useRouter();
  const [conversations, setConversations] = useState(initialConversations);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [draftModality, setDraftModality] = useState<Modality>("INDOOR");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingConv, setLoadingConv] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<ConversationItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const requestedRef = useRef<string | null>(null);
  const tempCounter = useRef(0);

  const active = conversations.find((c) => c.id === activeId) ?? null;
  const modality: Modality = active?.modality ?? draftModality;

  function handleError(e: unknown) {
    if (e instanceof ApiError && e.status === 401) {
      router.push("/login");
      return;
    }
    setError(e instanceof Error ? e.message : "Ocurrió un error inesperado.");
  }

  function newChat() {
    requestedRef.current = null;
    setActiveId(null);
    setMessages([]);
    setInput("");
    setError(null);
    setSidebarOpen(false);
  }

  async function selectConversation(id: string) {
    setSidebarOpen(false);
    if (id === activeId) return;
    requestedRef.current = id;
    setError(null);
    setActiveId(id);
    setMessages([]);
    setLoadingConv(true);
    try {
      const data = await chatApi.getConversation(id);
      if (requestedRef.current === id) setMessages(data.messages);
    } catch (e) {
      if (requestedRef.current === id) handleError(e);
    } finally {
      if (requestedRef.current === id) setLoadingConv(false);
    }
  }

  function requestDelete(id: string) {
  const target = conversations.find((c) => c.id === id);
  if (target) setPendingDelete(target);
}

async function confirmDelete() {
  if (!pendingDelete) return;
  const id = pendingDelete.id;
  setDeleting(true);
  setError(null);
  try {
    await chatApi.deleteConversation(id);
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (id === activeId) newChat();
  } catch (e) {
    handleError(e);
  } finally {
    setDeleting(false);
    setPendingDelete(null);
  }
}

  async function changeModality(next: Modality) {
    if (!activeId) {
      setDraftModality(next);
      return;
    }
    const id = activeId;
    const previous = modality;
    setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, modality: next } : c)));
    try {
      await chatApi.updateModality(id, next);
    } catch (e) {
      setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, modality: previous } : c)));
      handleError(e);
    }
  }

  async function send(text: string) {
    const content = text.trim();
    if (!content || sending) return;

    setError(null);
    setSending(true);
    setInput("");

    const tempId = `temp-${++tempCounter.current}`;
    setMessages((prev) => [
      ...prev,
      { id: tempId, role: "USER", content, createdAt: new Date().toISOString() },
    ]);

    try {
      let convId = activeId;
      if (!convId) {
        const { conversation } = await chatApi.createConversation(draftModality);
        convId = conversation.id;
        requestedRef.current = convId;
        setConversations((prev) => [conversation, ...prev]);
        setActiveId(convId);
      }

      const res = await chatApi.sendMessage(convId, content);
      const id = convId;
      setMessages((prev) => [...prev.filter((m) => m.id !== tempId), res.userMessage, res.assistantMessage]);
      setConversations((prev) => {
        const current = prev.find((c) => c.id === id);
        if (!current) return prev;
        return [
          { ...current, title: res.title, updatedAt: new Date().toISOString() },
          ...prev.filter((c) => c.id !== id),
        ];
      });
    } catch (e) {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setInput(content);
      handleError(e);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        open={sidebarOpen}
        busy={sending}
        user={user}
        onClose={() => setSidebarOpen(false)}
        onNew={newChat}
        onSelect={selectConversation}
        onDelete={requestDelete}
      />

      <section className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-border px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir historial"
              className="rounded-full p-2 text-muted hover:text-foreground md:hidden"
            >
              <Menu className="size-5" />
            </button>
            <h1 className="min-w-0 flex-1 truncate font-display text-xl font-bold uppercase">
              {active?.title ?? DEFAULT_CONVERSATION_TITLE}
            </h1>
            <ThemeToggle />
          </div>
          <div className="mt-3">
            <ModalitySwitch value={modality} onChange={changeModality} disabled={sending} />
          </div>
        </header>

        <MessageList
          messages={messages}
          modality={modality}
          sending={sending}
          loading={loadingConv}
          onSuggestion={send}
        />

        {error && (
          <div className="mx-auto w-full max-w-3xl px-4 pb-2">
            <div
              role="alert"
              className="flex items-start justify-between gap-3 rounded-xl border border-red-400/50 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300"
            >
              <span>
                <strong>Pelota fuera.</strong> {error}
              </span>
              <button type="button" onClick={() => setError(null)} aria-label="Cerrar aviso">
                <X className="size-4" />
              </button>
            </div>
          </div>
        )}

        <Composer value={input} onChange={setInput} onSend={() => send(input)} disabled={sending} />
      </section>
      <ConfirmDialog
        open={pendingDelete !== null}
        title="¿Retirar este partido?"
        description={`«${pendingDelete?.title ?? ""}» y todos sus mensajes se eliminarán de tu historial. Esta acción no se puede deshacer.`}
        confirmLabel="Retirar partido"
        loading={deleting}
        loadingLabel="Retirando…"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}