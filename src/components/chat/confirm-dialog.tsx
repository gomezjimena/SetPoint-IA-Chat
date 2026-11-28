"use client";

import { useEffect, useId, useRef } from "react";
import { ShieldCheck, Trash2 } from "lucide-react";

type Props = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  loadingLabel?: string;
  variant?: "danger" | "primary";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancelar",
  loadingLabel = "Procesando…",
  variant = "danger",
  loading = false,
  onConfirm,
  onCancel,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const uid = useId();
  const danger = variant === "danger";
  const Icon = danger ? Trash2 : ShieldCheck;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${uid}-title`}
      aria-describedby={`${uid}-desc`}
      onCancel={(e) => {
        e.preventDefault();
        if (!loading) onCancel();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onCancel();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border border-border bg-surface p-0 text-foreground shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >
      <div className="p-6">
        <div
          className={`flex size-12 items-center justify-center rounded-full ${
            danger ? "bg-red-500/15 text-red-600 dark:text-red-300" : "bg-accent/15 text-accent"
          }`}
        >
          <Icon className="size-6" />
        </div>
        <h2 id={`${uid}-title`} className="mt-4 font-display text-3xl font-extrabold uppercase leading-none">
          {title}
        </h2>
        <p id={`${uid}-desc`} className="mt-3 text-muted">
          {description}
        </p>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            disabled={loading}
            className="rounded-full border border-border bg-surface px-5 py-2.5 font-semibold transition hover:bg-surface-2 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`rounded-full px-5 py-2.5 font-semibold transition disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 ${
              danger
                ? "bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-600"
                : "bg-primary text-primary-foreground hover:opacity-90 focus-visible:outline-accent"
            }`}
          >
            {loading ? loadingLabel : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}