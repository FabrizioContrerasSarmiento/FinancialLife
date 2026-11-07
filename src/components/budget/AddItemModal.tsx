"use client";

import { useDialogFocus } from "@/components/use-dialog-focus";
import React, { useState } from "react";
import { Frequency } from "@/lib/finance/types";
import { CurrencyCode } from "@/lib/currency/types";
import {
  CATEGORY_LABELS,
  FIXED_EXPENSE_CATEGORIES,
  VARIABLE_EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  SAVINGS_TYPES,
} from "@/lib/budget/categories";
import { FREQUENCY_LABELS } from "@/lib/budget/normalization";
import { Button } from "@/components/ui/button";
import { X, Plus } from "lucide-react";

export type AddItemKind =
  | "INCOME"
  | "FIXED_EXPENSE"
  | "VARIABLE_EXPENSE"
  | "SAVINGS"
  | "GOAL";

export interface AddItemModalProps {
  initial?: {name:string;amount:number;frequency:Frequency;category?:string;type?:string};
  isOpen: boolean;
  onClose: () => void;
  kind: AddItemKind;
  currency: CurrencyCode;
  onAdd: (data: {
    name: string;
    amount: number;
    frequency: Frequency;
    category: string;
    type?: "FIXED" | "VARIABLE";
    savingsType?: string;
  }) => void;
}

export function AddItemModal({
  initial,
  isOpen,
  onClose,
  kind,
  currency,
  onAdd,
}: AddItemModalProps) {
  const [name, setName] = useState(initial?.name??"");
  const [amount, setAmount] = useState<string>(initial?String(initial.amount):"");
  const [frequency, setFrequency] = useState<Frequency>(initial?.frequency??"MONTHLY");
  const [category, setCategory] = useState<string>(() => {
    if(initial) return initial.category ?? initial.type ?? "OTHER";
    if (kind === "INCOME") return INCOME_CATEGORIES[0];
    if (kind === "FIXED_EXPENSE") return FIXED_EXPENSE_CATEGORIES[0];
    if (kind === "VARIABLE_EXPENSE") return VARIABLE_EXPENSE_CATEGORIES[0];
    if (kind === "SAVINGS") return SAVINGS_TYPES[0];
    return "TRAVEL";
  });

  useDialogFocus(isOpen, onClose);
  if (!isOpen) return null;

  const getTitle = () => {
    if (initial) return "Editar partida";
    switch (kind) {
      case "INCOME":
        return "Agregar Ingreso";
      case "FIXED_EXPENSE":
        return "Agregar Gasto Fijo";
      case "VARIABLE_EXPENSE":
        return "Agregar Gasto Variable";
      case "SAVINGS":
        return "Agregar Asignación de Ahorro";
      case "GOAL":
        return "Agregar Aporte a Meta";
    }
  };

  const getAvailableCategories = () => {
    switch (kind) {
      case "INCOME":
        return INCOME_CATEGORIES.map((c) => ({
          key: c,
          label: CATEGORY_LABELS[c] ?? c,
        }));
      case "FIXED_EXPENSE":
        return FIXED_EXPENSE_CATEGORIES.map((c) => ({
          key: c,
          label: CATEGORY_LABELS[c] ?? c,
        }));
      case "VARIABLE_EXPENSE":
        return VARIABLE_EXPENSE_CATEGORIES.map((c) => ({
          key: c,
          label: CATEGORY_LABELS[c] ?? c,
        }));
      case "SAVINGS":
        return SAVINGS_TYPES.map((c) => ({
          key: c,
          label: CATEGORY_LABELS[c] ?? c,
        }));
      case "GOAL":
        return [
          { key: "TRAVEL", label: "Viaje / Vacaciones" },
          { key: "CAR", label: "Vehículo / Auto" },
          { key: "HOME", label: "Vivienda / Inmueble" },
          { key: "EDUCATION", label: "Educación / Carrera" },
          { key: "TECHNOLOGY", label: "Tecnología / Equipamiento" },
          { key: "WEDDING", label: "Boda / Evento" },
          { key: "RETIREMENT", label: "Retiro / Libertad Financiera" },
          { key: "OTHER", label: "Otra Meta" },
        ];
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = Number(amount);
    if (!name.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0 || parsedAmount > 1e9 || name.length > 100) {
      return;
    }

    onAdd({
      name: name.trim(),
      amount: parsedAmount,
      frequency,
      category,
      type:
        kind === "FIXED_EXPENSE"
          ? "FIXED"
          : kind === "VARIABLE_EXPENSE"
            ? "VARIABLE"
            : undefined,
      savingsType: kind === "SAVINGS" ? category : undefined,
    });

    setName("");
    setAmount("");
    onClose();
  };

  return (
    <div role="dialog" aria-modal="true" aria-label={initial?"Editar partida":"Agregar partida"} className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-white border border-line-strong rounded-xs shadow-elevation w-full max-w-md max-h-[90dvh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-line-subtle bg-surface-subtle">
          <h3 className="font-extrabold text-base text-dark tracking-tight">
            {getTitle()}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="text-text-muted hover:text-dark p-1 rounded-xs transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block font-mono text-xs font-bold uppercase tracking-wider text-dark mb-1.5">
              Nombre o Concepto
            </label>
            <input
              type="text" maxLength={100}
              required
              placeholder="Ej. Salario, Alquiler, Gimnasio, etc."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white text-dark text-sm px-3.5 py-2 rounded-xs border border-line-subtle focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-xs font-bold uppercase tracking-wider text-dark mb-1.5">
                Monto ({currency})
              </label>
              <input
                type="number" max={1000000000}
                required
                min="0.01"
                step="any"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-white text-dark font-mono text-sm px-3.5 py-2 rounded-xs border border-line-subtle focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue"
              />
            </div>

            <div>
              <label className="block font-mono text-xs font-bold uppercase tracking-wider text-dark mb-1.5">
                Frecuencia
              </label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as Frequency)}
                className="w-full bg-white text-dark text-sm px-3 py-2 rounded-xs border border-line-subtle focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue cursor-pointer"
              >
                {(Object.keys(FREQUENCY_LABELS) as Frequency[]).map((f) => (
                  <option key={f} value={f}>
                    {FREQUENCY_LABELS[f]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs font-bold uppercase tracking-wider text-dark mb-1.5">
              Categoría
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-white text-dark text-sm px-3 py-2 rounded-xs border border-line-subtle focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue cursor-pointer"
            >
              {getAvailableCategories().map((cat) => (
                <option key={cat.key} value={cat.key}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-line-subtle">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              className="flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Guardar</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
