import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
export const metadata: Metadata = { title: "Iniciar sesión | FinancialLife UMAI" };
export default function Page() { return <Suspense fallback={<main className="workspace" role="status">Cargando…</main>}><AuthForm /></Suspense>; }
