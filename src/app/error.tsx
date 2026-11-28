"use client";

import { useEffect } from "react";
import { ErrorView } from "@/components/error-view";

export default function ErrorPage({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorView
      eyebrow="Error del servidor"
      title="Pelota fuera"
      message="Algo no salió como esperábamos. Puede ser un problema temporal de conexión. Inténtalo de nuevo en unos segundos."
      reference={error.digest}
      onRetry={() => window.location.reload()}
    />
  );
}