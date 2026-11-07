"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { useAuth } from "@/components/auth-context";
import { getFirebaseServices } from "@/lib/firebase";
import { friendlyError, safeDestination } from "@/lib/errors";

export function AuthForm() {
  const { user, loading, error: configurationError } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const destination = safeDestination(searchParams.get("next"));
  const register = searchParams.get("mode") === "register";
  const movementReason = searchParams.get("reason") === "movimientos" || destination.split("?")[0] === "/movimientos";
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (!loading && user) router.replace(destination); }, [loading, user, router, destination]);
  function switchMode(nextRegister: boolean) {
    const params = new URLSearchParams(searchParams.toString());
    if (nextRegister) params.set("mode", "register");
    else params.delete("mode");
    setError("");
    const query = params.toString();
    window.history.replaceState(null, "", `/login${query ? `?${query}` : ""}`);
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return;
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email")).trim();
    const password = String(data.get("password"));
    if (register && password !== data.get("confirm")) { setError("Las contraseñas no coinciden."); return; }
    setBusy(true); setError("");
    try {
      const auth = getFirebaseServices().auth;
      await (register ? createUserWithEmailAndPassword(auth, email, password) : signInWithEmailAndPassword(auth, email, password));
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
    <div className="mt-5 grid grid-cols-2 border border-line-strong p-1" role="group" aria-label="Elegir acceso o registro">
      <button
        type="button"
        aria-pressed={!register}
        disabled={busy}
        onClick={() => switchMode(false)}
        className={`px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${!register ? "bg-dark text-white" : "text-text-secondary hover:bg-surface-subtle"}`}
      >
        Iniciar sesión
      </button>
      <button
        type="button"
        aria-pressed={register}
        disabled={busy}
        onClick={() => switchMode(true)}
        className={`px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${register ? "bg-dark text-white" : "text-text-secondary hover:bg-surface-subtle"}`}
      >
        Crear cuenta
      </button>
    </div>
    <h1 className="mt-4 text-3xl font-extrabold tracking-tight">{register ? "Empezá a construir tu futuro." : "Volvé a tu plan."}</h1>
    <p className="my-5 text-sm text-text-secondary">{register ? "Creá tu cuenta para organizar tus movimientos." : "Ingresá para continuar con tus finanzas."}</p>
    {movementReason && <p className="mb-4 text-sm text-text-secondary">Tus movimientos son privados. Iniciá sesión para verlos y guardarlos en tu cuenta. Después volverás a Movimientos.</p>}
    {(error || configurationError) && <p role="alert" className="notice-error">{error || configurationError}</p>}
    <form onSubmit={submit} className="form-grid">
      <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label>Contraseña<input name="password" type="password" autoComplete={register ? "new-password" : "current-password"} minLength={6} maxLength={128} required /></label>
      {register && <label>Repetir contraseña<input name="confirm" type="password" autoComplete="new-password" minLength={6} maxLength={128} required /></label>}
      <button className="action" disabled={busy || !!configurationError}>{busy ? "Procesando…" : register ? "Crear cuenta" : "Ingresar"}</button>
    </form>
    <button type="button" className="action secondary mt-4 w-full" onClick={google} disabled={busy || !!configurationError}>Continuar con Google</button>
    {!register && <Link className="mt-4 block text-sm text-electric-blue underline" href="/forgot-password">Recuperar contraseña</Link>}
  </section></main>;
}
