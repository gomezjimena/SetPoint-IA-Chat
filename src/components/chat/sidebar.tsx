"use client";

import { Plus, Trash2, X, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/logo";
import { SignOutButton } from "@/components/sign-out-button";
import { HISTORY_LABEL, MODALITY_LABELS, NEW_CHAT_LABEL } from "@/lib/labels";
import type { ConversationItem } from "@/types/chat";
import Link from "next/link";

type Props = {
  conversations: ConversationItem[];
  activeId: string | null;
  open: boolean;
  busy: boolean;
  user: { name: string; role: "ADMIN" | "USER" };
  onClose: () => void;
  onNew: () => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
};

export function Sidebar({ conversations, activeId, open, busy, user, onClose, onNew, onSelect, onDelete }: Props) {
  return (
    <>
      {open && (
        <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={onClose} aria-hidden="true" />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-80 max-w-[85vw] flex-col border-r border-border bg-surface transition-transform md:static md:max-w-none md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-4 py-4">
          <Logo className="text-xl" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar historial"
            className="rounded-full p-2 text-muted hover:text-foreground md:hidden"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="px-4">
          <button
            type="button"
            onClick={onNew}
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Plus className="size-4" /> {NEW_CHAT_LABEL}
          </button>
        </div>

        <h2 className="px-4 pb-2 pt-6 text-xs font-semibold uppercase tracking-wider text-muted">
          {HISTORY_LABEL}
        </h2>

        <nav aria-label={HISTORY_LABEL} className="flex-1 overflow-y-auto px-2 pb-2">
          {conversations.length === 0 ? (
            <p className="px-2 py-4 text-sm text-muted">Aún no tienes partidos. Empieza con tu primer saque.</p>
          ) : (
            <ul className="space-y-1">
              {conversations.map((c) => (
                <li key={c.id} className="group relative">
                  <button
                    type="button"
                    onClick={() => onSelect(c.id)}
                    disabled={busy}
                    aria-current={c.id === activeId ? "true" : undefined}
                    className={`w-full rounded-xl px-3 py-2.5 pr-10 text-left transition disabled:opacity-60 ${
                      c.id === activeId ? "bg-surface-2" : "hover:bg-surface-2/60"
                    }`}
                  >
                    <span className="block truncate text-sm font-medium">{c.title}</span>
                    <span className="text-xs text-muted">{MODALITY_LABELS[c.modality]}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(c.id)}
                    disabled={busy}
                    aria-label={`Retirar «${c.title}» del historial`}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted transition hover:text-foreground focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </nav>

            {user.role === "ADMIN" && (
            <div className="px-4 pb-3">
              <Link
                href="/admin"
                className="flex items-center justify-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm font-semibold transition hover:bg-surface-2"
              >
                <ShieldCheck className="size-4" /> Panel de administración
              </Link>
            </div>
          )}

        <div className="flex items-center justify-between gap-2 border-t border-border p-4">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="text-xs text-muted">{user.role === "ADMIN" ? "Administrador" : "Jugador"}</p>
          </div>
          <SignOutButton />
        </div>
      </aside>
    </>
  );
}