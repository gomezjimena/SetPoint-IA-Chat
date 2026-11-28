import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

type Props = { searchParams: Promise<{ next?: string; error?: string }> };

async function LoginContent({ searchParams }: Props) {
  const { next, error } = await searchParams;
  const notice =
    error === "enlace" ? "El enlace no es válido o ya venció. Solicita uno nuevo." : undefined;
  return <AuthForm mode="login" next={next} notice={notice} />;
}

export default function LoginPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<AuthForm mode="login" />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}