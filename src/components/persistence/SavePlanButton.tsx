"use client";

import { useDialogFocus } from "@/components/use-dialog-focus";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, CheckCircle2, Loader2, X } from "lucide-react";
import { useAuth } from "@/components/auth-context";
import { friendlyError } from "@/lib/errors";
import { GuestSavePrompt } from "./GuestSavePrompt";
import { Button } from "@/components/ui/button";
import { discardPendingSave, storePendingSave, takePendingSave } from "@/lib/persistence/saved-items";

export interface SavePlanButtonProps {
  defaultName: string;
  itemTypeLabel: string; // e.g. "objetivo", "presupuesto", "proyección", "estrategia"
  onSave: (name: string) => Promise<void>;
  className?: string;
  variant?: "primary" | "secondary" | "outline";
  draftKey?: string;
  returnPath?: string;
  draft?: unknown;
  onRestoreDraft?: (draft: unknown) => void;
}

export function SavePlanButton({
  defaultName,
  itemTypeLabel,
  onSave,
  className = "",
  variant = "primary",
  draftKey,
  returnPath,
  draft,
  onRestoreDraft,
}: SavePlanButtonProps) {
  const { user, loading } = useAuth();
  const isAuthenticated = !!user;
  const [isGuestPromptOpen, setIsGuestPromptOpen] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [planName, setPlanName] = useState(defaultName);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);


  useDialogFocus(isSaveModalOpen,()=>{if(!isSaving)setIsSaveModalOpen(false);});

  useEffect(() => {
    if (loading || !user || !draftKey || !returnPath || !onRestoreDraft) return;
    Promise.resolve().then(() => {
      const pending = takePendingSave(draftKey, returnPath);
      if (!pending) return;
      onRestoreDraft(pending.data);
      if (pending.intent === "save") {
        setPlanName(defaultName);
        setSaveSuccess(false);
        setSaveError(null);
        setIsSaveModalOpen(true);
      }
    });
  }, [defaultName, draftKey, loading, onRestoreDraft, returnPath, user]);

  const handleButtonClick = () => {
    if (!isAuthenticated) {
      if (draftKey && returnPath && draft !== undefined) {
        storePendingSave({ version: 1, key: draftKey, path: returnPath, intent: "save", data: draft });
      }
      setIsGuestPromptOpen(true);
    } else {
      setPlanName(defaultName);
      setSaveSuccess(false);
      setSaveError(null);
      setIsSaveModalOpen(true);
    }
  };

  const closeGuestPrompt = () => {
    if (draftKey && returnPath) discardPendingSave(draftKey, returnPath);
    setIsGuestPromptOpen(false);
  };

  const handleConfirmSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planName.trim()) return;

    setIsSaving(true);
    setSaveError(null);
    try {
      await onSave(planName.trim());
      setSaveSuccess(true);

    } catch (err: unknown) {
      const msg = friendlyError(err);
      setSaveError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Button
        variant={variant === "primary" ? "accent" : "outline"}
        size="sm"
        onClick={handleButtonClick}
        disabled={loading}
        className={`inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider ${className}`}
      >
        <Bookmark className="w-3.5 h-3.5" />
        <span>Guardar {itemTypeLabel}</span>
      </Button>

      {/* Guest registration prompt */}
      <GuestSavePrompt
        isOpen={isGuestPromptOpen}
        onClose={closeGuestPrompt}
        toolName={itemTypeLabel}
        returnPath={returnPath}
      />

      {/* Authenticated Save Modal */}
      {isSaveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className="bg-white border border-line-strong rounded-xs max-w-md w-full p-6 shadow-elevation space-y-4 animate-in zoom-in-95 duration-150"
            role="dialog"
            aria-modal="true"
            aria-label="Guardar plan"
          >
            <div className="flex items-center justify-between border-b border-line-subtle pb-3">
              <span className="font-mono text-xs uppercase tracking-wider font-bold text-dark">
                Guardar {itemTypeLabel}
              </span>
              <button
                type="button"
                onClick={() => setIsSaveModalOpen(false)}
                className="text-text-muted hover:text-dark p-1 rounded-xs transition-colors cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {saveSuccess ? (
              <div className="py-6 flex flex-col items-center justify-center text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 animate-in zoom-in-50" />
                <h4 className="font-heading text-lg font-bold text-dark">
                  Guardado correctamente.
                </h4>
                <p className="text-xs text-text-muted">
                  Podés acceder a este guardado y recuperarlo desde Mis guardados.
                </p>
                <Link
                  href="/mis-guardados"
                  className="font-mono text-xs text-electric-blue hover:underline font-semibold"
                >
                  Ir a Mis guardados →
                </Link>
              </div>
            ) : (
              <form onSubmit={handleConfirmSave} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="save-plan-name"
                    className="block font-mono text-xs font-semibold text-text-muted uppercase"
                  >
                    Nombre del plan
                  </label>
                  <input
                    id="save-plan-name"
                    type="text"
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    required
                    maxLength={100}
                    className="w-full px-3 py-2 border border-line-strong rounded-xs font-sans text-sm text-dark focus:outline-none focus:border-electric-blue"
                    placeholder={`Mi ${itemTypeLabel}`}
                    autoFocus
                  />
                </div>

                {saveError && (
                  <p className="text-xs text-red-600 bg-red-50 p-2 rounded-xs border border-red-200">
                    {saveError}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-line-subtle">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsSaveModalOpen(false)}
                    disabled={isSaving}
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    variant="accent"
                    size="sm"
                    disabled={isSaving || !planName.trim()}
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                        <span>Guardando...</span>
                      </>
                    ) : (
                      <span>Guardar</span>
                    )}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
