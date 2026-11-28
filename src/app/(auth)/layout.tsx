import Link from "next/link";
import { X } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { CourtLines } from "@/components/court-lines";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden">
      <CourtLines className="pointer-events-none absolute left-1/2 top-1/2 w-[1100px] max-w-none -translate-x-1/2 -translate-y-1/2 text-foreground opacity-[0.07]" />
      <header className="relative z-10 flex items-center justify-between px-6 py-5">
        <Link href="/" aria-label="Ir al inicio">
          <Logo />
        </Link>
        <ThemeToggle />
      </header>
      <div className="relative z-10 flex flex-1 items-center justify-center px-4 pb-12">
        <div className="relative w-full max-w-md rounded-3xl border border-border bg-surface p-6 shadow-xl sm:p-8 [&_h1]:pr-10">
          <Link
            href="/"
            aria-label="Cerrar y volver al inicio"
            className="absolute right-4 top-4 inline-flex size-9 items-center justify-center rounded-full text-muted transition hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <X className="size-5" />
          </Link>
          {children}
        </div>
      </div>
    </main>
  );
}