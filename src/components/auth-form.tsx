"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useHydrated } from "@/lib/use-hydrated";

type Props = { mode: "login" | "registro"; next?: string; notice?: string };

const inputClass =
  "mt-1 w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/40";

function safeNext(next?: string) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/chat";
}

function translateError(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Correo o contraseña incorrectos.";
  if (m.includes("already registered")) return "Ya existe una cuenta con este correo.";
  if (m.includes("rate limit")) return "Demasiados intentos. Espera un momento e inténtalo de nuevo.";
  if (m.includes("password")) return "La contraseña no cumple los requisitos (mínimo 8 caracteres).";
  return "No pudimos completar la acción. Inténtalo de nuevo.";
}

export function AuthForm({ mode, next, notice }: Props) {
  
  const isLogin = mode === "login";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(notice ?? null);
  const [info, setInfo] = useState<string | null>(null);
  const hydrated = useHydrated();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  const formEl = e.currentTarget;
  setError(null);
  setInfo(null);

  const form = new FormData(formEl);
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const name = String(form.get("name") ?? "").trim();

  const clearPassword = () => {
    const field = formEl.elements.namedItem("password");
    if (field instanceof HTMLInputElement) field.value = "";
  };

  if (!isLogin && password.length < 8) {
    setError("La contraseña debe tener al menos 8 caracteres.");
    return;
  }

  setLoading(true);
  const supabase = createClient();

  if (isLogin) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError(translateError(error.message));
      clearPassword();
      setLoading(false);
      return;
    }
  } else {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) {
      setError(translateError(error.message));
      clearPassword();
      setLoading(false);
      return;
    }
    if (!data.session) {
      setInfo("Cuenta creada. Revisa tu correo para confirmarla y luego inicia sesión.");
      clearPassword();
      setLoading(false);
      return;
    }
  }

  // Recarga completa: borra el estado en memoria y evita que queden datos de otra sesión.
  window.location.assign(safeNext(next));
}

  return (
    <>
      <h1 className="font-display text-4xl font-extrabold uppercase leading-none">
        {isLogin ? "Vuelve a la cancha" : "Nuevo chat"}
      </h1>
      <p className="mt-2 text-muted">
        {isLogin
          ? "Inicia sesión para retomar tus partidas."
          : "Crea tu cuenta y empieza tu primera partida."}
      </p>

      <form onSubmit={onSubmit} method="post" className="mt-6 space-y-4">
        {!isLogin && (
          <label className="block text-sm font-medium">
            Nombre
            <input name="name" type="text" required autoComplete="name" className={inputClass} />
          </label>
        )}
        <label className="block text-sm font-medium">
          Correo
          <input name="email" type="email" required autoComplete="email" className={inputClass} />
        </label>
        <label className="block text-sm font-medium">
          Contraseña
          <input
            name="password"
            type="password"
            required
            minLength={isLogin ? undefined : 8}
            autoComplete={isLogin ? "current-password" : "new-password"}
            className={inputClass}
          />
        </label>

        {isLogin && (
          <div className="text-right text-sm">
            <Link href="/recuperar" className="text-muted underline hover:text-foreground">
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
        )}

        {error && (
          <p role="alert" className="rounded-xl border border-red-400/50 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">
            {error}
          </p>
        )}
        {info && (
          <p role="status" className="rounded-xl border border-border bg-surface-2 px-4 py-3 text-sm">
            {info}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || !hydrated}
          className="w-full rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {loading ? "Preparando el chat…" : isLogin ? "Entrar" : "Crear cuenta"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        {isLogin ? "¿Aún no tienes cuenta? " : "¿Ya tienes cuenta? "}
        <Link href={isLogin ? "/registro" : "/login"} className="font-semibold text-foreground underline">
          {isLogin ? "Regístrate" : "Inicia sesión"}
        </Link>
      </p>
    </>
  );
}