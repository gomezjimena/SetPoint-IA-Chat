"use client";

import { RefreshCw } from "lucide-react";
import { useAdminData } from "@/components/admin/use-admin-data";
import { adminApi } from "@/lib/admin-client";
import { MODALITY_LABELS } from "@/lib/labels";
import { MODALITIES } from "@/lib/validation";

function Score({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div className="rounded-3xl border border-border bg-surface p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-2 font-display text-6xl font-extrabold leading-none tabular-nums">
        {value.toLocaleString("es-CO")}
      </p>
      {hint && <p className="mt-2 text-sm text-muted">{hint}</p>}
    </div>
  );
}

const BAR_COLORS = { INDOOR: "bg-primary", BEACH: "bg-accent", COMPARE: "bg-sky" } as const;

const fetchStats = () => adminApi.stats().then((r) => r.stats);

export function StatsPanel() {
  const { data: stats, error, loading, reload } = useAdminData(fetchStats);

  if (loading && !stats) return <p className="text-muted">Calentando el marcador…</p>;

  if (!stats) {
    return (
      <div role="alert" className="rounded-2xl border border-red-400/50 bg-red-500/10 p-4 text-sm text-red-700 dark:text-red-300">
        <strong>Pelota fuera.</strong> {error ?? "No se pudieron cargar las estadísticas."}
        <button type="button" onClick={reload} className="ml-3 font-semibold underline">
          Reintentar
        </button>
      </div>
    );
  }

  const totalChats = MODALITIES.reduce((sum, m) => sum + stats.modalities[m], 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={reload}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm font-semibold transition hover:bg-surface-2 disabled:opacity-60"
        >
          <RefreshCw className="size-4" /> Actualizar
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Score
          label="Jugadores"
          value={stats.users}
          hint={`${stats.admins} administrador(es) · ${stats.usersWeek} nuevos esta semana`}
        />
        <Score label="Chats" value={stats.conversations} hint="Partidos creados en total" />
        <Score label="Mensajes" value={stats.messages} hint={`${stats.messagesWeek} en los últimos 7 días`} />
      </div>

      <section className="rounded-3xl border border-border bg-surface p-5">
        <h2 className="font-display text-2xl font-extrabold uppercase">Chats por modalidad</h2>
        <ul className="mt-4 space-y-3">
          {MODALITIES.map((m) => {
            const count = stats.modalities[m];
            const pct = totalChats ? Math.round((count / totalChats) * 100) : 0;
            return (
              <li key={m}>
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{MODALITY_LABELS[m]}</span>
                  <span className="text-muted">
                    {count} · {pct}%
                  </span>
                </div>
                <div className="mt-1 h-3 overflow-hidden rounded-full bg-surface-2">
                  <div className={`h-full rounded-full ${BAR_COLORS[m]}`} style={{ width: `${pct}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}