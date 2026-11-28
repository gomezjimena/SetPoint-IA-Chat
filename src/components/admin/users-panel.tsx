"use client";

import { useMemo, useState } from "react";
import { RefreshCw, ShieldCheck, ShieldOff, Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/chat/confirm-dialog";
import { useAdminData } from "@/components/admin/use-admin-data";
import { adminApi, handleAdminError, type AdminUser } from "@/lib/admin-client";
import { inputClass } from "@/components/form-styles";

type Pending =
  | { type: "delete"; user: AdminUser }
  | { type: "role"; user: AdminUser; role: "ADMIN" | "USER" };

type Copy = { title: string; description: string; confirmLabel: string; variant: "danger" | "primary" };

const EMPTY: AdminUser[] = [];
const fetchUsers = () => adminApi.users().then((r) => r.users);
const displayName = (u: AdminUser) => u.name?.trim() || u.email;

function dialogCopy(p: Pending | null): Copy {
  if (!p) return { title: "", description: "", confirmLabel: "", variant: "primary" };
  const who = displayName(p.user);
  if (p.type === "delete") {
    return {
      title: "¿Eliminar esta cuenta?",
      description: `La cuenta de ${p.user.email} y todos sus chats se eliminarán de forma permanente. Esta acción no se puede deshacer.`,
      confirmLabel: "Eliminar cuenta",
      variant: "danger",
    };
  }
  if (p.role === "ADMIN") {
    return {
      title: "¿Dar permisos de administrador?",
      description: `${who} podrá gestionar usuarios, configurar el asistente y ver las estadísticas.`,
      confirmLabel: "Hacer administrador",
      variant: "primary",
    };
  }
  return {
    title: "¿Quitar permisos de administrador?",
    description: `${who} dejará de poder entrar al panel y pasará a ser un jugador normal.`,
    confirmLabel: "Quitar permisos",
    variant: "primary",
  };
}

export function UsersPanel({ currentUserId }: { currentUserId: string }) {
  const { data, setData, error: loadError, loading, reload } = useAdminData(fetchUsers);
  const users = data ?? EMPTY;

  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [pending, setPending] = useState<Pending | null>(null);
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => u.email.toLowerCase().includes(q) || (u.name ?? "").toLowerCase().includes(q));
  }, [users, query]);

  async function confirm() {
    if (!pending) return;
    setBusy(true);
    setActionError(null);
    setNotice(null);
    try {
      if (pending.type === "delete") {
        await adminApi.deleteUser(pending.user.id);
        setData((prev) => (prev ? prev.filter((u) => u.id !== pending.user.id) : prev));
        setNotice("Cuenta eliminada.");
      } else {
        await adminApi.setRole(pending.user.id, pending.role);
        setData((prev) =>
          prev ? prev.map((u) => (u.id === pending.user.id ? { ...u, role: pending.role } : u)) : prev
        );
        setNotice("Rol actualizado.");
      }
    } catch (e) {
      setActionError(handleAdminError(e));
    } finally {
      setBusy(false);
      setPending(null);
    }
  }

  const copy = dialogCopy(pending);
  const error = actionError ?? loadError;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nombre o correo…"
          aria-label="Buscar jugadores"
          className={`${inputClass} mt-0 max-w-sm flex-1`}
        />
        <button
          type="button"
          onClick={reload}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm font-semibold transition hover:bg-surface-2 disabled:opacity-60"
        >
          <RefreshCw className="size-4" /> Actualizar
        </button>
        <p className="text-sm text-muted">
          {filtered.length} de {users.length}
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-400/50 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          <strong>Pelota fuera.</strong> {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-xl border border-border bg-surface-2 px-4 py-3 text-sm">
          {notice}
        </p>
      )}

      {loading && !data ? (
        <p className="text-muted">Cargando jugadores…</p>
      ) : filtered.length === 0 ? (
        <p className="text-muted">No hay jugadores que coincidan.</p>
      ) : (
        <ul className="space-y-3">
          {filtered.map((u) => {
            const isMe = u.id === currentUserId;
            const isAdmin = u.role === "ADMIN";
            return (
              <li key={u.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-border bg-surface p-4">
                <div className="min-w-0 flex-1 basis-56">
                  <p className="truncate font-semibold">
                    {displayName(u)}
                    {isMe && (
                      <span className="ml-2 rounded-full bg-surface-2 px-2 py-0.5 text-xs font-medium text-muted">Tú</span>
                    )}
                  </p>
                  <p className="truncate text-sm text-muted">{u.email}</p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    isAdmin ? "bg-primary text-primary-foreground" : "bg-surface-2 text-muted"
                  }`}
                >
                  {isAdmin ? "Administrador" : "Jugador"}
                </span>
                <p className="text-sm text-muted">
                  {u._count.conversations} chats · desde{" "}
                  {new Date(u.createdAt).toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" })}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={isMe}
                    title={isMe ? "No puedes cambiar tu propio rol" : undefined}
                    onClick={() => setPending({ type: "role", user: u, role: isAdmin ? "USER" : "ADMIN" })}
                    className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-sm font-semibold transition hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {isAdmin ? <ShieldOff className="size-4" /> : <ShieldCheck className="size-4" />}
                    {isAdmin ? "Quitar admin" : "Hacer admin"}
                  </button>
                  <button
                    type="button"
                    disabled={isMe}
                    title={isMe ? "No puedes eliminar tu propia cuenta" : undefined}
                    aria-label={`Eliminar la cuenta de ${u.email}`}
                    onClick={() => setPending({ type: "delete", user: u })}
                    className="inline-flex items-center rounded-full border border-border p-2 text-red-600 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40 dark:text-red-300"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={pending !== null}
        title={copy.title}
        description={copy.description}
        confirmLabel={copy.confirmLabel}
        variant={copy.variant}
        loading={busy}
        onConfirm={confirm}
        onCancel={() => setPending(null)}
      />
    </div>
  );
}