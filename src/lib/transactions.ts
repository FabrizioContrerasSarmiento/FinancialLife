import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { getFirebaseServices } from "@/lib/firebase";
import type { TransactionInput } from "@/types/transaction";

import { CurrencyRegistry } from "@/lib/currency/registry";

export function validateTransaction(value: TransactionInput): string | null {
  if (!CurrencyRegistry.isSupportedCurrency(value.currency) || value.unit !== "major") return "Moneda o unidad inválida.";
  if (["CLP", "PYG"].includes(value.currency) && !Number.isInteger(value.amount)) return "Esta moneda utiliza importes enteros.";
  if (!["income", "expense"].includes(value.type)) return "Tipo inválido.";
  if (!Number.isFinite(value.amount) || value.amount <= 0 || value.amount > 1000000000 || Math.abs(value.amount * 100 - Math.round(value.amount * 100)) > 0.00001) return "El monto debe ser positivo, hasta 1.000.000.000 y con un máximo de 2 decimales.";
  if (!value.category.trim() || value.category.length > 60) return "La categoría debe tener entre 1 y 60 caracteres.";
  if (value.description.length > 500) return "La descripción admite hasta 500 caracteres.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value.date) || value.date < "1900-01-01" || value.date > "2099-12-31") return "Fecha inválida.";
  const date = new Date(value.date + "T00:00:00Z");
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value.date) return "Fecha inválida.";
  return null;
}
export function transactionsCollection() {
  const { auth, db } = getFirebaseServices();
  if (!auth.currentUser) throw new Error("Sesión requerida");
  return collection(db, "users", auth.currentUser.uid, "transactions");
}
export async function saveTransaction(value: TransactionInput, id?: string) {
  const error = validateTransaction(value);
  if (error) throw new Error(error);
  const data = { ...value, category: value.category.trim(), description: value.description.trim() };
  const ref = transactionsCollection();
  if (id) await updateDoc(doc(ref, id), data);
  else await addDoc(ref, { ...data, createdAt: serverTimestamp() });
}
export async function removeTransaction(id: string) { await deleteDoc(doc(transactionsCollection(), id)); }
