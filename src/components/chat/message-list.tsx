"use client";

import { useEffect, useRef } from "react";
import { VolleyBall } from "@/components/volley-ball";
import { CourtLines } from "@/components/court-lines";
import { Markdown } from "@/components/chat/markdown";
import { SUGGESTIONS } from "@/lib/labels";
import type { MessageItem, Modality } from "@/types/chat";

type Props = {
  messages: MessageItem[];
  modality: Modality;
  sending: boolean;
  loading: boolean;
  onSuggestion: (text: string) => void;
};

export function MessageList({ messages, modality, sending, loading, onSuggestion }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, sending]);

  const empty = messages.length === 0 && !loading;

  return (
    <div role="log" aria-live="polite" className="relative flex-1 overflow-y-auto">
      {empty ? (
        <div className="relative flex h-full flex-col items-center justify-center px-6 text-center">
          <CourtLines className="pointer-events-none absolute left-1/2 top-1/2 w-[900px] max-w-none -translate-x-1/2 -translate-y-1/2 text-foreground opacity-[0.05]" />
          <VolleyBall className="animate-serve relative size-14 text-accent" />
          <h2 className="relative mt-4 font-display text-4xl font-extrabold uppercase">Cancha libre</h2>
          <p className="relative mt-1 text-muted">Haz tu primer saque con una pregunta de voleibol.</p>
          <div className="relative mt-6 flex max-w-xl flex-wrap justify-center gap-2">
            {SUGGESTIONS[modality].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onSuggestion(s)}
                disabled={sending}
                className="rounded-full border border-border bg-surface px-4 py-2 text-sm transition hover:bg-surface-2 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6">
          {loading && <p className="text-center text-sm text-muted">Cargando partido…</p>}

          {messages.map((m) =>
            m.role === "USER" ? (
              <div
                key={m.id}
                className="ml-auto max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-primary px-4 py-3 text-primary-foreground"
              >
                {m.content}
              </div>
            ) : (
              <div key={m.id} className="flex gap-3">
                <VolleyBall className="mt-1 size-7 shrink-0 text-accent" />
                <div className="min-w-0 max-w-[90%] rounded-2xl rounded-tl-sm bg-surface-2 px-4 py-3">
                  <Markdown>{m.content}</Markdown>
                </div>
              </div>
            )
          )}

          {sending && (
            <div className="flex items-center gap-3 text-sm text-muted">
              <VolleyBall className="animate-serve size-7 text-accent" />
              Armando la jugada…
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      )}
    </div>
  );
}