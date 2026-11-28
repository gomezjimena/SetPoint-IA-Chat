import { useCallback, useEffect, useState } from "react";
import { handleAdminError } from "@/lib/admin-client";

// `fetcher` debe ser una función estable (definida fuera del componente).
export function useAdminData<T>(fetcher: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetcher().then(
      (result) => {
        if (cancelled) return;
        setData(result);
        setError(null);
        setLoading(false);
      },
      (e) => {
        if (cancelled) return;
        setError(handleAdminError(e));
        setLoading(false);
      }
    );
    return () => {
      cancelled = true;
    };
  }, [fetcher, version]);

  const reload = useCallback(() => {
    setLoading(true);
    setVersion((v) => v + 1);
  }, []);

  return { data, setData, error, loading, reload };
}