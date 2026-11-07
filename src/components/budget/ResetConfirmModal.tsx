"use client";

import { useDialogFocus } from "@/components/use-dialog-focus";
import React from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, X } from "lucide-react";

export interface ResetConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  actionType: "RESET" | "CLEAR";
}

export function ResetConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  actionType,
}: ResetConfirmModalProps) {
  useDialogFocus(isOpen, onClose);
  if (!isOpen) return null;

  const isReset = actionType === "RESET";

  return (
    <div role="dialog" aria-modal="true" aria-label="Confirmar cambio de presupuesto" className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-white border border-line-strong rounded-xs shadow-elevation w-full max-w-sm overflow-hidden p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-amber-700">
            <span className="p-2 bg-amber-100 rounded-xs">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
            </span>
            <h3 className="font-extrabold text-base text-dark">
              {isReset ? "Restablecer Ejemplo" : "Limpiar Presupuesto"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-text-muted hover:text-dark p-1 rounded-xs"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-text-secondary leading-relaxed">
          {isReset
            ? "Esta acción reemplazará los ítems actuales por la ejemplo educativo de presupuesto con montos predefinidos para tu moneda."
            : "Esta acción eliminará todos los ingresos, gastos y asignaciones actuales de esta simulación. Empezarás desde cero."}
        </p>

        <div className="pt-2 flex items-center justify-end gap-3 border-t border-line-subtle">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant={isReset ? "primary" : "accent"}
            className={
              !isReset
                ? "bg-rose-600 hover:bg-rose-700 text-white border-rose-600"
                : undefined
            }
            size="sm"
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {isReset ? "Sí, restablecer" : "Sí, vaciar todo"}
          </Button>
        </div>
      </div>
    </div>
  );
}
