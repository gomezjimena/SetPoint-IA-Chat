"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { SignOutButton } from "@/components/sign-out-button";
import { StatsPanel } from "@/components/admin/stats-panel";
import { UsersPanel } from "@/components/admin/users-panel";
import { SettingsPanel } from "@/components/admin/settings-panel";

const TABS = [
  { id: "stats", label: "Marcador" },
  { id: "users", label: "Jugadores" },
  { id: "assistant", label: "Asistente" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function AdminApp({ currentUserId }: { currentUserId: string }) {
  const [tab, setTab] = useState<TabId>("stats");

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Logo className="text-xl sm:text-2xl" />
          <div className="flex items-center gap-2">
            <Link
              href="/chat"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm font-semibold transition hover:bg-surface-2"
            >
              <ArrowLeft className="size-4" />
              <span className="hidden sm:inline">Volver al chat</span>
              <span className="sm:hidden">Chat</span>
            </Link>
            <ThemeToggle />
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <p className="text-sm font-semibold uppercase tracking-widest text-muted">Panel de administración</p>
        <h1 className="mt-1 font-display text-5xl font-extrabold uppercase leading-none">Cancha central</h1>

        <div role="tablist" aria-label="Secciones del panel" className="mt-6 inline-flex max-w-full overflow-x-auto rounded-full border border-border bg-surface p-1">
          {TABS.map((t) => {
            const active = t.id === tab;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={active}
                aria-controls={`panel-${t.id}`}
                onClick={() => setTab(t.id)}
                className={`whitespace-nowrap rounded-full px-5 py-2 text-sm font-semibold transition ${
                  active ? "bg-primary text-primary-foreground" : "text-muted hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="mt-6">
          {tab === "stats" && <StatsPanel />}
          {tab === "users" && <UsersPanel currentUserId={currentUserId} />}
          {tab === "assistant" && <SettingsPanel />}
        </div>
      </main>
    </div>
  );
}