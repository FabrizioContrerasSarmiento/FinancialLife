"use client";
import { Fragment, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "./auth-context";
export function SessionBoundary({ children, required = false }: { children: React.ReactNode; required?: boolean }) {
  const { user, loading, error } = useAuth();
  const router = useRouter(); const path = usePathname();
  useEffect(() => {
    if (!loading && !user && required && !error) router.replace(`/login?next=${encodeURIComponent(path + window.location.search)}${path === "/movimientos" ? "&reason=movimientos" : ""}`);
  }, [user, loading, required, error, router, path]);
  if (error && required) return <main className="workspace"><p role="alert">{error}</p></main>;
  if (loading || (required && !user)) return <main className="workspace" role="status">Verificando sesión…</main>;
  return <Fragment key={user?.uid ?? "guest"}>{children}</Fragment>;
}
