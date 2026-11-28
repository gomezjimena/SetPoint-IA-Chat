"use client";

import Link from "next/link";
import { Home, RotateCcw } from "lucide-react";
import { CourtLines } from "@/components/court-lines";
import { VolleyBall } from "@/components/volley-ball";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

type Props = {
  eyebrow: string;
  title: string;
  message: string;
  reference?: string;
  onRetry?: () => void;
};

export function ErrorView({ eyebrow, title, message, reference, onRetry }: Props) {
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden">
      <CourtLines className="pointer-events-none absolute left-1/2 top-1/2 w-[1100px] max-w-none -translate-x-1/2 -translate-y-1/2 text-foreground opacity-[0.07]" />

      <header className="relative z-10 flex items-center justify-between px-6 py-5">
        <Link href="/" aria-label="Ir al inicio">
          <Logo />
        </Link>
        <ThemeToggle />
      </header>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-16 text-center">
        <VolleyBall className="animate-serve size-16 text-accent" />
        <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-muted">{eyebrow}</p>
        <h1 className="mt-2 font-display text-6xl font-extrabold uppercase leading-none sm:text-8xl">
          {title}
        </h1>
        <p className="mt-4 max-w-md text-lg text-muted">{message}</p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <RotateCcw className="size-4" /> Reintentar
            </button>
          )}
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-6 py-3 font-semibold transition hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Home className="size-4" /> Volver al inicio
          </Link>
        </div>

        {reference && <p className="mt-6 text-xs text-muted">Código de referencia: {reference}</p>}
      </div>
    </main>
  );
}