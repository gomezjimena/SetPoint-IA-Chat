"use client";

import { useEffect, useRef } from "react";
import { SendHorizontal } from "lucide-react";
import { MAX_MESSAGE_LENGTH } from "@/lib/validation";

type Props = {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  disabled: boolean;
};

export function Composer({ value, onChange, onSend, disabled }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const canSend = value.trim().length > 0 && !disabled;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (canSend) onSend();
    }
  }

  return (
    <div className="border-t border-border bg-background px-4 py-3">
      <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-3xl border border-border bg-surface p-2 focus-within:border-accent">
        <textarea
          ref={ref}
          rows={1}
          value={value}
          maxLength={MAX_MESSAGE_LENGTH}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Pregúntale a SetPoint AI…"
          aria-label="Escribe tu pregunta"
          className="max-h-40 flex-1 resize-none bg-transparent px-3 py-2 outline-none placeholder:text-muted"
        />
        <button
          type="button"
          onClick={onSend}
          disabled={!canSend}
          aria-label="Enviar mensaje"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:opacity-90 disabled:opacity-40"
        >
          <SendHorizontal className="size-5" />
        </button>
      </div>
      <p className="mx-auto mt-1 max-w-3xl px-2 text-xs text-muted">
        Enter envía · Shift + Enter hace salto de línea · SetPoint AI puede equivocarse: verifica las
        reglas oficiales.
        {value.length > MAX_MESSAGE_LENGTH * 0.8 && ` · ${value.length}/${MAX_MESSAGE_LENGTH}`}
      </p>
    </div>
  );
}