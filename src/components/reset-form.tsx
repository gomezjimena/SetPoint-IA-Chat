"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { buttonClass, inputClass } from "@/components/form-styles";
import { useHydrated } from "@/lib/use-hydrated";

function translateError(message: string) {
  const m = message.toLowerCase();
  if (m.includes("different")) return "La nueva contraseña debe ser diferente a la anterior.";
  if (m.includes("session")) return "El enlace venció. Solicita uno nuevo.";
  return "No pudimos cambiar la contraseña. Solicita un enlace nuevo e inténtalo de nuevo.";
}

export function ResetForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hydrated = useHydrated();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirm = String(form.get("confirm") ?? "");

    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (password !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    const { error } = await createClient().auth.updateUser({ password });
    if (error) {
      setError(translateError(error.message));
      setLoading(false);
      return;
    }
    window.location.assign("/chat");
  }

  return (
    <>
      <h1 className="font-display text-4xl font-extrabold uppercase leading-none">
        Nueva contraseña
      </h1>
      <p className="mt-2 text-muted">Elige una contraseña nueva para volver a la cancha.</p>

      <form onSubmit={onSubmit} method="post" className="mt-6 space-y-4">
        <label className="block text-sm font-medium">
          Nueva contraseña
          <input name="password" type="password" required minLength={8} autoComplete="new-password" className={inputClass} />
        </label>
        <label className="block text-sm font-medium">
          Confirmar contraseña
          <input name="confirm" type="password" required minLength={8} autoComplete="new-password" className={inputClass} />
        </label>
        {error && (
          <p role="alert" className="rounded-xl border border-red-400/50 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">
            {error}
          </p>
        )}
        <button type="submit" disabled={loading || !hydrated} className={buttonClass}>
          {loading ? "Guardando…" : "Guardar contraseña"}
        </button>
      </form>
    </>
  );
}