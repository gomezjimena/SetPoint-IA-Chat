import Link from "next/link";
import { ArrowRight, History, LayoutGrid, Scale, ShieldCheck, Sun } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { CourtLines } from "@/components/court-lines";
import { VolleyBall } from "@/components/volley-ball";

const btnPrimary =
  "inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-6 sm:py-3 sm:text-base";
const btnGhost =
  "inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-6 sm:py-3 sm:text-base";

  const modalities = [
  {
    icon: LayoutGrid,
    title: "Piso",
    text: "6 contra 6: rotaciones, sistemas como el 5-1 y el 6-2, el líbero y el juego de transición.",
  },
  {
    icon: Sun,
    title: "Playa",
    text: "2 contra 2: sin posiciones fijas, arena, viento y sol, y comunicación con tu compañero.",
  },
  {
    icon: Scale,
    title: "Comparar",
    text: "Dos modalidades, un mismo deporte: entiende qué cambia en técnica, táctica y reglas.",
  },
];

const features = [
  {
    icon: History,
    title: "Tus partidas, guardadas",
    text: "Cada conversación es una partida. Retómalo cuando quieras desde tu historial.",
  },
  {
    icon: ShieldCheck,
    title: "Responde con criterio",
    text: "Solo habla de voleibol, no inventa datos y te dice cuando no está seguro.",
  },
  {
    icon: VolleyBall,
    title: "Claro u oscuro",
    text: "Cancha de día o cancha de noche: tú eliges cómo entrenar.",
  },
];

export default function Home() {
  return (
    <div className="relative overflow-hidden">
      <CourtLines className="pointer-events-none absolute left-1/2 top-24 w-[1200px] max-w-none -translate-x-1/2 text-foreground opacity-[0.06]" />

     <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6 sm:py-5">
        <Logo className="text-xl sm:text-2xl" />
        <nav className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <Link href="/login" className="hidden px-3 py-2 font-medium hover:underline sm:inline">
            Iniciar sesión
          </Link>
          <Link href="/registro" className={btnPrimary}>
            Nuevo chat
          </Link>
        </nav>
      </header>

      <main className="relative z-10">
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-12 lg:grid-cols-2 lg:pt-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 text-sm font-medium text-muted">
              <span className="size-2 rounded-full bg-accent" />
              IA especializada · Piso y Playa
            </span>
            <h1 className="mt-6 font-display text-5xl font-extrabold uppercase leading-[0.95] tracking-tight sm:text-7xl">
              Entrena tu cabeza <br />
              como entrenas <span className="text-accent">tu saque</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted">
              SetPoint AI es tu entrenador de voleibol: reglamento, técnica, táctica y preparación
              física, tanto en cancha de piso como en arena.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/registro" className={btnPrimary}>
                Nuevo chat <ArrowRight className="size-4" />
              </Link>
              <Link href="/login" className={btnGhost}>
                Ya tengo cuenta
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl border border-border bg-surface p-5 shadow-xl">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-display text-lg font-bold uppercase tracking-wide">
                  Partido: bloqueo en red
                </span>
                <span className="rounded-full bg-surface-2 px-3 py-1 text-xs font-semibold text-muted">
                  Comparar
                </span>
              </div>
              <div className="space-y-3 text-sm">
                <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-3 text-primary-foreground">
                  ¿Qué diferencia hay entre bloquear en piso y en playa?
                </p>
                <p className="max-w-[90%] rounded-2xl rounded-bl-sm bg-surface-2 px-4 py-3">
                  En piso, el toque de bloqueo no cuenta como uno de los tres toques del equipo. En
                  playa sí cuenta, así que después de bloquear solo te quedan dos toques.
                </p>
              </div>
            </div>
            <VolleyBall className="animate-serve absolute -right-3 -top-10 size-16 text-accent sm:-right-8" />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-20">
          <h2 className="font-display text-4xl font-extrabold uppercase tracking-tight">
            Elige tu cancha
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {modalities.map(({ icon: Icon, title, text }) => (
              <article key={title} className="rounded-3xl border border-border bg-surface p-6">
                <Icon className="size-8 text-accent" />
                <h3 className="mt-4 font-display text-2xl font-bold uppercase">{title}</h3>
                <p className="mt-2 text-muted">{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-24">
          <div className="grid gap-4 md:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-3xl bg-surface-2 p-6">
                <Icon className="size-7 text-accent" />
                <h3 className="mt-3 text-lg font-semibold">{title}</h3>
                <p className="mt-1 text-muted">{text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-border py-8 text-center text-sm text-muted">
        SetPoint AI · Proyecto integrador de Ingeniería Web
      </footer>
    </div>
  );
}