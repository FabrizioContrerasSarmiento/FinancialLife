"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { useAuth } from "@/components/auth-context";
import { getFirebaseServices } from "@/lib/firebase";
import { friendlyError, safeDestination } from "@/lib/errors";

export function AuthForm({ register = false }: { register?: boolean }) {
  const { user, loading, error: configurationError } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const destination = safeDestination(searchParams.get("next"));
  const [createAccount, setCreateAccount] = useState(register || searchParams.get("mode") === "registro");
  const movementReason = searchParams.get("reason") === "movimientos" || destination.split("?")[0] === "/movimientos";
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (!loading && user) router.replace(destination); }, [loading, user, router, destination]);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return;
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email")).trim();
    const password = String(data.get("password"));
    if (createAccount && password !== data.get("confirm")) { setError("Las contraseñas no coinciden."); return; }
    setBusy(true); setError("");
    try {
      const auth = getFirebaseServices().auth;
      await (createAccount ? createUserWithEmailAndPassword(auth, email, password) : signInWithEmailAndPassword(auth, email, password));
    } catch (e) { setError(friendlyError(e)); } finally { setBusy(false); }
  }
  async function google() {
    setBusy(true); setError("");
    try { await signInWithPopup(getFirebaseServices().auth, new GoogleAuthProvider()); }
    catch (e) { setError(friendlyError(e)); } finally { setBusy(false); }
  }
  if (loading || user) return <main className="workspace" role="status">Verificando sesión…</main>;
  return <main className="auth-page bg-tech-grid"><section className="auth-card">
    <p className="eyebrow">FINANCIALLIFE UMAI // TU ESPACIO PERSONAL</p>
    <h1 className="mt-4 text-3xl font-extrabold tracking-tight">{createAccount ? "Empezá a construir tu futuro." : "Volvé a tu plan."}</h1>
    <p className="my-5 text-sm text-text-secondary">{createAccount ? "Creá tu cuenta para organizar tus movimientos." : "Ingresá para continuar con tus finanzas."}</p>
    {movementReason && <p className="mb-4 text-sm text-text-secondary">Tus movimientos son privados. Iniciá sesión para verlos y guardarlos en tu cuenta. Después volverás a Movimientos.</p>}
    {(error || configurationError) && <p role="alert" className="notice-error">{error || configurationError}</p>}
    <form onSubmit={submit} className="form-grid">
      <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label>Contraseña<input name="password" type="password" autoComplete={createAccount ? "new-password" : "current-password"} minLength={6} maxLength={128} required /></label>
      {createAccount && <label>Repetir contraseña<input name="confirm" type="password" autoComplete="new-password" minLength={6} maxLength={128} required /></label>}
      <button className="action" disabled={busy || !!configurationError}>{busy ? "Procesando…" : createAccount ? "Crear cuenta" : "Ingresar"}</button>
    </form>
    <button type="button" className="action secondary mt-4 w-full" onClick={google} disabled={busy || !!configurationError}>Continuar con Google</button>
    {!createAccount && <Link className="mt-4 block text-sm text-electric-blue underline" href="/forgot-password">Recuperar contraseña</Link>}
    <p className="mt-6 text-sm">{createAccount ? "¿Ya tenés cuenta?" : "¿Primera vez?"} <button type="button" disabled={busy} className="text-electric-blue underline" onClick={()=>{setCreateAccount(!createAccount);setError("");}}>{createAccount ? "Iniciar sesión" : "Crear cuenta"}</button></p>
  </section></main>;
}
