"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { buttonClass, inputClass } from "@/components/form-styles";
import { useHydrated } from "@/lib/use-hydrated";

export function RecoverForm() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hydrated = useHydrated();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();

    setLoading(true);
    const { error } = await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/restablecer`,
    });
    setLoading(false);

    if (error) {
      setError("No pudimos enviar el correo. Inténtalo de nuevo en unos minutos.");
      return;
    }
    setSent(true);
  }

  return (
    <>
      <h1 className="font-display text-4xl font-extrabold uppercase leading-none">
        Pide tiempo fuera
      </h1>
      <p className="mt-2 text-muted">
        Escribe tu correo y te enviaremos un enlace para elegir una nueva contraseña.
      </p>

      {sent ? (
        <p role="status" className="mt-6 rounded-xl border border-border bg-surface-2 px-4 py-3 text-sm">
          Si el correo está registrado, te enviamos un enlace para restablecer tu contraseña.
          Revisa también la carpeta de spam.
        </p>
      ) : (
        <form onSubmit={onSubmit} method="post" className="mt-6 space-y-4">
          <label className="block text-sm font-medium">
            Correo
            <input name="email" type="email" required autoComplete="email" className={inputClass} />
          </label>
          {error && (
            <p role="alert" className="rounded-xl border border-red-400/50 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">
              {error}
            </p>
          )}
          <button type="submit" disabled={loading || !hydrated} className={buttonClass}>
            {loading ? "Enviando…" : "Enviar enlace"}
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-muted">
        <Link href="/login" className="font-semibold text-foreground underline">
          Volver a iniciar sesión
        </Link>
      </p>
    </>
  );
}