"use client";

import { useDialogFocus } from "@/components/use-dialog-focus";
import React from "react";
import { AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface DeleteAccountModalProps {
  password:string;
  onPasswordChange:(value:string)=>void;
  requiresPassword:boolean;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  isDeleting: boolean;
}

export function DeleteAccountModal({
  password,onPasswordChange,requiresPassword,
  isOpen,
  onClose,
  onConfirm,
  isDeleting,
}: DeleteAccountModalProps) {
  useDialogFocus(isOpen, onClose);
  if (!isOpen) return null;

  return (
    <div role="dialog" aria-modal="true" aria-label="Eliminar cuenta" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white border border-red-200 max-w-md w-full p-6 shadow-elevation space-y-5 rounded-xs relative">
        <button
          type="button"
          onClick={onClose}
          disabled={isDeleting}
          className="absolute top-4 right-4 text-text-muted hover:text-dark transition-colors cursor-pointer"
          aria-label="Cerrar modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-3">
          <div className="p-2 bg-red-50 text-red-600 rounded-xs shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>

          <div className="space-y-1.5">
            <h3 className="font-heading text-lg font-bold text-dark">
              ¿Eliminar tu cuenta de FinLife?
            </h3>
            <p className="text-sm text-text-muted leading-relaxed">
              Esta acción eliminará tu cuenta y la información asociada de forma
              permanente. No se puede deshacer.
            </p>
          </div>
        </div>

        <div className="p-3 bg-neutral-50 border border-line-subtle rounded-xs text-xs text-text-secondary leading-relaxed font-mono">
          Podrás seguir utilizando todas las herramientas y calculadoras de
          FinLife como invitado en cualquier momento.
        </div>

        {requiresPassword && <label className="block text-sm">Confirmá tu contraseña<input type="password" autoComplete="current-password" value={password} onChange={e=>onPasswordChange(e.target.value)} className="mt-2 w-full border p-2" /></label>}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-3">
          <Button
            type="button"
            variant="ghost"
            size="md"
            onClick={onClose}
            disabled={isDeleting}
            className="w-full sm:w-auto"
          >
            Cancelar
          </Button>

          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={onConfirm}
            disabled={isDeleting || (requiresPassword && !password)}
            className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white border-red-600"
          >
            {isDeleting ? "Eliminando..." : "Confirmar eliminación"}
          </Button>
        </div>
      </div>
    </div>
  );
}
