"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Sparkles, X, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface GuestSavePromptProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  toolName?: string;
  returnPath?: string;
}

export function GuestSavePrompt({
  isOpen,
  onClose,
  title = "Iniciá sesión o creá una cuenta para guardar este resultado",
  toolName = "este plan",
  returnPath = "/mis-guardados",
}: GuestSavePromptProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="bg-white border border-line-strong rounded-xs max-w-md w-full p-6 shadow-elevation space-y-5 animate-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-electric-blue/10 text-electric-blue rounded-xs">
              <Sparkles className="w-4 h-4" />
            </span>
            <span className="font-mono text-xs uppercase tracking-wider font-bold text-electric-blue">
              Cuenta opcional
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-text-muted hover:text-dark p-1 rounded-xs transition-colors cursor-pointer"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          <h3 className="font-heading text-lg font-bold text-dark leading-snug">
            {title}
          </h3>
          <p className="text-sm text-text-muted leading-relaxed">
            Tu trabajo queda conservado temporalmente en este dispositivo. Después
            de autenticarte volverás a esta herramienta para revisar y confirmar
            el guardado de {toolName}. No se guardará automáticamente.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2 border-t border-line-subtle">
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="order-2 sm:order-1 text-text-muted hover:text-dark"
          >
            Seguir sin guardar
          </Button>

          <Link href={`/login?next=${encodeURIComponent(returnPath)}`} className="action secondary order-1 sm:order-2">
              <span>Iniciar sesión</span>
          </Link>
          <Link href={`/login?mode=register&next=${encodeURIComponent(returnPath)}`} className="action order-1 sm:order-2">
              <span>Crear cuenta</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>
      </div>
    </div>
  );
}
