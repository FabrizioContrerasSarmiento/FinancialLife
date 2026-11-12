"use client";

import { FormEvent, useMemo, useState } from "react";
import { Bot, ChevronRight, Loader2, Sparkles, X } from "lucide-react";
import { useAuth } from "@/components/auth-context";
import { useDialogFocus } from "@/components/use-dialog-focus";
import { Button } from "@/components/ui/button";
import { buildToolAnalysisContext, type AssistantResponse } from "@/lib/assistant/core";
import { cn } from "@/lib/utils";

export interface AIAnalyzeButtonProps {
  tool: string;
  origin: string;
  parameters?: Record<string, unknown>;
  results?: Record<string, unknown>;
  privateContext?: boolean;
  className?: string;
}

const QUESTIONS = [
  "Explicame este resultado en lenguaje simple.",
  "Compará el resultado con un escenario más conservador sin recalcularlo.",
  "Dame sugerencias educativas para interpretar estos valores.",
];

export function AIAnalyzeButton(props: AIAnalyzeButtonProps) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState(QUESTIONS[0]);
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [response, setResponse] = useState<AssistantResponse | null>(null);
  const context = useMemo(() => buildToolAnalysisContext({
    tool: props.tool,
    origin: props.origin,
    parameters: props.parameters,
    results: props.results,
  }), [props.origin, props.parameters, props.results, props.tool]);

  function closePanel() {
    if (sending) return;
    setOpen(false);
  }

  function openPanel() {
    setOpen(true);
    setError("");
    setResponse(null);
    setConsent(false);
  }

  useDialogFocus(open, closePanel);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!consent || !question.trim() || sending) return;
    setSending(true);
    setError("");
    setResponse(null);
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        Accept: "application/json",
      };
      if (user) headers.Authorization = `Bearer ${await user.getIdToken()}`;
      const request = await fetch("/api/asistente", {
        method: "POST",
        headers,
        body: JSON.stringify({ question: question.trim(), context, consent: true }),
      });
      const body = await request.json().catch(() => ({})) as Partial<AssistantResponse & { message: string }>;
      if (!request.ok) throw new Error(body.message || "No pudimos analizar el resultado.");
      if (typeof body.answer !== "string" || typeof body.available !== "boolean") {
        throw new Error("La respuesta del asistente no es válida.");
      }
      setResponse(body as AssistantResponse);
      setConsent(false);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "No pudimos analizar el resultado.");
    } finally {
      setSending(false);
    }
  }

  return <>
    {!open && <button
      type="button"
      onClick={openPanel}
      className={cn(
        "fixed right-[calc(1rem+env(safe-area-inset-right))] bottom-[calc(1rem+env(safe-area-inset-bottom))] z-30 flex size-14 items-center justify-center rounded-full bg-hot-orange text-white shadow-[0_8px_24px_rgba(10,15,46,0.28)] transition-transform hover:scale-105 hover:brightness-110 active:scale-95 sm:right-6 sm:bottom-6",
        props.className,
      )}
      aria-label={`Abrir asistente de IA para ${props.tool}`}
      title="Asistente de IA"
    >
      <Bot className="size-6" aria-hidden="true" />
    </button>}

    {open && <div
      className="fixed inset-0 z-50 bg-dark/45 backdrop-blur-[1px] sm:bg-dark/25"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closePanel();
      }}
    >
      <section
        className="absolute inset-x-0 bottom-0 flex max-h-[calc(100dvh-1rem)] flex-col overflow-hidden rounded-t-2xl border border-line-strong bg-white shadow-[0_-12px_40px_rgba(10,15,46,0.18)] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:max-h-[calc(100dvh-3rem)] sm:w-[min(29rem,calc(100vw-3rem))] sm:rounded-xl sm:shadow-[0_16px_50px_rgba(10,15,46,0.22)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-analysis-title"
      >
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-line-subtle px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-hot-orange">
              <Sparkles className="size-3" aria-hidden="true" />
              Asistente contextual
            </p>
            <h2 id="ai-analysis-title" className="mt-1 truncate text-lg font-extrabold">
              {props.tool}
            </h2>
          </div>
          <button
            type="button"
            onClick={closePanel}
            disabled={sending}
            className="-mr-2 flex size-10 shrink-0 items-center justify-center rounded-full text-text-muted hover:bg-surface-subtle hover:text-dark"
            aria-label="Cerrar asistente"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>

        <div className="min-h-0 overflow-y-auto px-5 py-5 sm:px-6">
          {!consent && !response ? <section aria-labelledby="ai-consent-title">
            <h3 id="ai-consent-title" className="text-base font-extrabold text-dark">Antes de comenzar</h3>
            <p className="mt-3 text-sm leading-relaxed text-text-secondary">
              La IA utilizará los datos de esta simulación para ayudarte a interpretar los resultados. ¿Querés continuar?
            </p>

            <details className="group mt-4 border-t border-line-subtle pt-3 text-xs text-text-muted">
              <summary className="flex cursor-pointer list-none items-center gap-1.5 font-semibold text-electric-blue marker:hidden">
                <ChevronRight className="size-3.5 transition-transform group-open:rotate-90" aria-hidden="true" />
                Ver qué datos se compartirán
              </summary>
              <div className="mt-3 border-l-2 border-line-subtle pl-3 leading-relaxed">
                <ul className="space-y-1.5">
                  <li>El nombre de la herramienta que estás usando.</li>
                  <li>Los valores ingresados para esta simulación.</li>
                  <li>Los resultados calculados que se muestran en pantalla.</li>
                  {props.privateContext && <li>Los valores visibles del seguimiento de esta meta guardada.</li>}
                </ul>
                <p className="mt-2">No se comparten tus credenciales ni datos de identificación.</p>
              </div>
            </details>

            <div className="mt-6 flex flex-col-reverse gap-2 border-t border-line-subtle pt-4 min-[380px]:flex-row min-[380px]:justify-end">
              <Button type="button" variant="ghost" onClick={closePanel}>Cancelar</Button>
              <Button type="button" variant="accent" onClick={() => setConsent(true)}>Continuar</Button>
            </div>
          </section> : response ? <section aria-live="polite">
            <div className="border-l-2 border-electric-blue pl-4">
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-dark">{response.answer}</p>
              <p className="mt-3 text-[11px] leading-relaxed text-text-muted">{response.disclaimer}</p>
            </div>
            <div className="mt-6 flex flex-col-reverse gap-2 border-t border-line-subtle pt-4 min-[380px]:flex-row min-[380px]:justify-end">
              <Button type="button" variant="ghost" onClick={closePanel}>Cerrar</Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setResponse(null);
                  setError("");
                  setConsent(false);
                }}
              >
                Hacer otra consulta
              </Button>
            </div>
          </section> : <form onSubmit={submit} className="space-y-4">
            <fieldset disabled={sending} className="space-y-2">
              <legend className="mb-2 text-xs font-bold">¿Qué querés pedirle?</legend>
              {QUESTIONS.map((option) => <label key={option} className="flex items-start gap-2 text-sm leading-snug">
                <input
                  type="radio"
                  name="ai-question"
                  checked={question === option}
                  onChange={() => setQuestion(option)}
                  className="mt-0.5 accent-electric-blue"
                />
                <span>{option}</span>
              </label>)}
            </fieldset>

            <label className="block text-xs font-bold">
              Consulta personalizada
              <textarea
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                maxLength={1200}
                rows={3}
                disabled={sending}
                className="mt-1.5 w-full resize-y rounded-sm border border-line-strong p-2.5 text-sm font-normal"
              />
            </label>

            <button
              type="button"
              onClick={() => setConsent(false)}
              disabled={sending}
              className="text-xs font-semibold text-electric-blue underline underline-offset-4"
            >
              Revisar privacidad y datos compartidos
            </button>

            {error && <p role="alert" className="notice-error mb-0">{error}</p>}

            <div className="flex flex-col-reverse gap-2 border-t border-line-subtle pt-4 min-[380px]:flex-row min-[380px]:justify-end">
              <Button type="button" variant="ghost" onClick={closePanel} disabled={sending}>Cancelar</Button>
              <Button type="submit" variant="accent" disabled={!question.trim() || sending}>
                {sending ? <><Loader2 className="size-3.5 animate-spin" aria-hidden="true" />Analizando…</> : "Consultar"}
              </Button>
            </div>
          </form>}
        </div>
      </section>
    </div>}
  </>;
}
