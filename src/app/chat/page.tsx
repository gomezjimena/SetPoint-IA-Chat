import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { SignOutButton } from "@/components/sign-out-button";
import { connection } from "next/server";

async function Welcome() {
  await connection();
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  return (
    <>
      <p className="mt-16 font-display text-4xl font-extrabold uppercase">
        Hola, {profile.name ?? profile.email}
      </p>
      <p className="mt-2 text-muted">Rol: {profile.role}. Aquí irá el chat.</p>
    </>
  );
}

export default function ChatPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <header className="flex items-center justify-between">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <SignOutButton />
        </div>
      </header>
      <Suspense fallback={<p className="mt-16 text-muted">Calentando…</p>}>
        <Welcome />
      </Suspense>
    </div>
  );
}