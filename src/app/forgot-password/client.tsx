"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { sendPasswordResetEmail } from "firebase/auth";
import { getFirebaseServices } from "@/lib/firebase";
import { friendlyError } from "@/lib/errors";

function CurrentYear() {
  return <>{new Date().getFullYear()}</>;
}

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("Ingresá un email válido."); return; }

    setIsSubmitting(true);
    try {
      await sendPasswordResetEmail(getFirebaseServices().auth, email.trim());
      setIsSubmitted(true);
    } catch (error) {
      setError(friendlyError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col justify-between py-12 px-4 sm:px-6 lg:px-8">
      {/* Top back navigation */}
      <div className="max-w-md mx-auto w-full">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-text-muted hover:text-electric-blue transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver al inicio de sesión</span>
        </Link>
      </div>

      {/* Main card */}
      <div className="max-w-md mx-auto w-full my-8 space-y-6">
        <div className="space-y-2 text-center">
          <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-electric-blue bg-electric-blue/10 px-2.5 py-1 rounded-xs">
            <KeyRound className="w-3 h-3 text-electric-blue" />
            Recuperación de Acceso
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-dark">
            Recuperar contraseña
          </h1>
          <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
            Ingresá tu correo electrónico para recibir las instrucciones de
            restablecimiento.
          </p>
        </div>

        {isSubmitted ? (
          <div className="p-5 bg-surface-subtle/80 border border-line-strong rounded-xs space-y-3 animate-in fade-in duration-150">
            <div className="flex items-center gap-2 text-emerald-600">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span className="font-heading font-bold text-sm text-dark">
                Solicitud procesada
              </span>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Si existe una cuenta asociada a este correo electrónico, recibirás
              instrucciones para recuperar el acceso.
            </p>
            <div className="pt-3">
              <Link href="/login">
                <span className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold bg-hot-orange text-white">
                  Volver a Iniciar sesión
                </span>
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="block font-mono text-xs font-bold uppercase text-dark">
                Correo electrónico registrado
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@email.com"
                disabled={isSubmitting}
                className="w-full"
              />
              {error && (
                <p className="text-[11px] text-red-600 font-mono mt-1">
                  {error}
                </p>
              )}
            </div>

            <Button
              type="submit"
              variant="accent"
              size="md"
              fullWidth
              disabled={isSubmitting}
              className="mt-2"
            >
              {isSubmitting ? "Enviando..." : "Enviar instrucciones"}
            </Button>
          </form>
        )}

        <div className="pt-4 border-t border-line-subtle text-center">
          <Link
            href="/calculadoras"
            className="text-xs text-text-muted hover:text-dark transition-colors font-mono"
          >
            Continuar usando FinLife sin cuenta
          </Link>
        </div>
      </div>

      {/* Footer hint */}
      <div className="max-w-md mx-auto w-full text-center text-[11px] text-text-muted font-mono">
        FinLife © <Suspense fallback={null}><CurrentYear /></Suspense> — Proyecto educativo UMAI.
      </div>
    </div>
  );
}
