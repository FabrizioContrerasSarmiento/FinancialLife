"use client";

import React, { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-compat";

interface AssistantResponse {
  answer: string;
  disclaimer: string;
  available: boolean;
}

const DEFAULT_DISCLAIMER = "Información educativa; no constituye una recomendación de inversión.";

export default function AsistentePage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [question, setQuestion] = useState("");
  const [response, setResponse] = useState<AssistantResponse | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.replace("/login?next=/asistente");
    }
  }, [isAuthLoading, isAuthenticated, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || isSubmitting) return;

    setIsSubmitting(true);
    setError(null);
    setResponse(null);

    try {
      setResponse({answer:"El asistente no está disponible ahora. Podés seguir usando las calculadoras y simulaciones de FinLife.",disclaimer:DEFAULT_DISCLAIMER,available:false});
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : "No pudimos responder tu consulta. Intentá nuevamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-dark">

      <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="border-b border-line-subtle pb-7">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-electric-blue">Mi FinLife</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Asistente financiero</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
            Entendé conceptos y resultados de FinLife con explicaciones claras, sin recomendaciones de compra o venta.
          </p>
        </div>

        {isAuthLoading ? (
          <p className="py-12 text-sm text-text-muted">Verificando tu sesión…</p>
        ) : isAuthenticated ? (
          <div className="py-8 sm:py-10"><p role="status" className="mb-6 text-sm text-text-muted">Proveedor de IA pendiente de configuración. Las consultas no se envían ni se guardan.</p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <label htmlFor="assistant-question" className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-dark">
                Tu consulta
              </label>
              <textarea
                id="assistant-question"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                maxLength={1200}
                rows={5}
                disabled={isSubmitting}
                placeholder="Por ejemplo: ¿Cómo interpreto el resultado de mi proyección?"
                className="w-full resize-y border-y border-line-strong bg-white px-0 py-4 text-base leading-relaxed text-dark outline-none transition-colors placeholder:text-text-muted focus:border-electric-blue disabled:cursor-not-allowed disabled:opacity-60"
              />
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-relaxed text-text-muted">{DEFAULT_DISCLAIMER}</p>
                <Button type="submit" variant="accent" disabled={isSubmitting || !question.trim()} className="shrink-0">
                  {isSubmitting ? "Pensando…" : "Consultar"}
                </Button>
              </div>
            </form>

            {error && <p role="alert" className="mt-8 border-l-2 border-hot-orange py-2 pl-3 text-sm text-text-secondary">{error}</p>}

            {response && (
              <section aria-live="polite" className="mt-10 border-t-2 border-electric-blue pt-5">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-electric-blue">Respuesta</p>
                <p className="mt-3 whitespace-pre-wrap text-base leading-relaxed text-dark">{response.answer}</p>
                <p className="mt-5 border-t border-line-subtle pt-3 text-xs leading-relaxed text-text-muted">{response.disclaimer || DEFAULT_DISCLAIMER}</p>
              </section>
            )}
          </div>
        ) : null}
      </main>

    </div>
  );
}
