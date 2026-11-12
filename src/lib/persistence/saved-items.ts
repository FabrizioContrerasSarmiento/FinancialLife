"use client";

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type DocumentData,
  type Timestamp,
} from "firebase/firestore";
import { getFirebaseServices } from "@/lib/firebase";
import { CurrencyRegistry } from "@/lib/currency/registry";

export const SAVED_TOOL_IDS = [
  "compound-interest",
  "savings",
  "inflation",
  "loans",
  "car",
  "trip",
  "retirement",
  "emergency-fund",
  "goal-calculator",
  "currency-converter",
  "portfolio-simulator",
  "asset-comparison",
  "asset-exploration",
] as const;

export type SavedToolId = (typeof SAVED_TOOL_IDS)[number];
export type SavedItemCategory = "CALCULATOR" | "PLANNER" | "INVESTMENT";

export interface SavedItemInput {
  name: string;
  toolId: SavedToolId;
  toolLabel: string;
  category: SavedItemCategory;
  route: string;
  currency: string;
  resultSummary: string;
  parameters: unknown;
  result: unknown;
}

export interface SavedItem extends Omit<SavedItemInput, "parameters" | "result"> {
  id: string;
  parameters: Record<string, unknown>;
  result: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  version: 1;
}

const ROUTES = new Set([
  "/calculadoras/interes-compuesto",
  "/calculadoras/ahorro",
  "/calculadoras/inflacion",
  "/calculadoras/prestamos",
  "/calculadoras/auto",
  "/calculadoras/viaje",
  "/calculadoras/jubilacion",
  "/calculadoras/fondo-emergencia",
  "/calculadoras/objetivo",
  "/calculadoras/conversor",
  "/mercados",
]);

function ownCollection() {
  const { auth, db } = getFirebaseServices();
  if (!auth.currentUser) throw new Error("Iniciá sesión para acceder a tus guardados.");
  return collection(db, "users", auth.currentUser.uid, "savedItems");
}

function safeId(id: string) {
  if (!/^[A-Za-z0-9_-]{1,150}$/.test(id)) throw new Error("Identificador inválido.");
  return id;
}

function timestamp(value: Timestamp | undefined) {
  return value?.toDate?.().toISOString() ?? "";
}

function json(value: unknown, label: string) {
  const serialized = JSON.stringify(value, (_key, item) => {
    if (typeof item === "number" && !Number.isFinite(item)) return null;
    return item;
  });
  if (!serialized || serialized.length > 100_000) {
    throw new Error(`${label} supera el tamaño admitido.`);
  }
  return serialized;
}

function validate(input: SavedItemInput) {
  const name = input.name.trim();
  if (!name || name.length > 100) throw new Error("El nombre debe tener entre 1 y 100 caracteres.");
  if (!SAVED_TOOL_IDS.includes(input.toolId)) throw new Error("Herramienta no admitida.");
  if (!["CALCULATOR", "PLANNER", "INVESTMENT"].includes(input.category)) throw new Error("Categoría inválida.");
  if (!ROUTES.has(input.route)) throw new Error("Ruta de herramienta inválida.");
  if (!CurrencyRegistry.isSupportedCurrency(input.currency)) throw new Error("Moneda no admitida.");
  if (!input.toolLabel.trim() || input.toolLabel.length > 100) throw new Error("Nombre de herramienta inválido.");
  if (!input.resultSummary.trim() || input.resultSummary.length > 500) throw new Error("Resumen inválido.");
  return {
    name,
    toolId: input.toolId,
    toolLabel: input.toolLabel.trim(),
    category: input.category,
    route: input.route,
    currency: input.currency,
    resultSummary: input.resultSummary.trim(),
    parametersJson: json(input.parameters, "La configuración"),
    resultJson: json(input.result, "El resultado"),
    version: 1 as const,
  };
}

function unpack(id: string, data: DocumentData): SavedItem {
  let parameters: Record<string, unknown> = {};
  let result: Record<string, unknown> = {};
  try {
    parameters = JSON.parse(data.parametersJson) as Record<string, unknown>;
    result = JSON.parse(data.resultJson) as Record<string, unknown>;
  } catch {
    throw new Error("El guardado está dañado y no se puede recuperar.");
  }
  return {
    id,
    name: data.name,
    toolId: data.toolId,
    toolLabel: data.toolLabel,
    category: data.category,
    route: data.route,
    currency: data.currency,
    resultSummary: data.resultSummary,
    parameters,
    result,
    version: 1,
    createdAt: timestamp(data.createdAt),
    updatedAt: timestamp(data.updatedAt),
  };
}

export async function createSavedItem(input: SavedItemInput): Promise<SavedItem> {
  const data = validate(input);
  const ref = await addDoc(ownCollection(), {
    ...data,
    unit: "major",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return getSavedItem(ref.id);
}

export async function listSavedItems(): Promise<SavedItem[]> {
  const snapshot = await getDocs(query(ownCollection(), orderBy("updatedAt", "desc")));
  return snapshot.docs.map((item) => unpack(item.id, item.data()));
}

export async function getSavedItem(id: string): Promise<SavedItem> {
  const snapshot = await getDoc(doc(ownCollection(), safeId(id)));
  if (!snapshot.exists()) throw new Error("El guardado no existe en tu cuenta.");
  return unpack(snapshot.id, snapshot.data());
}

export async function renameSavedItem(id: string, name: string) {
  const clean = name.trim();
  if (!clean || clean.length > 100) throw new Error("El nombre debe tener entre 1 y 100 caracteres.");
  await updateDoc(doc(ownCollection(), safeId(id)), { name: clean, updatedAt: serverTimestamp() });
}

export async function deleteSavedItem(id: string) {
  await deleteDoc(doc(ownCollection(), safeId(id)));
}

export const PENDING_SAVE_KEY = "finlife:pending-save:v1";

export interface PendingSaveDraft {
  version: 1;
  key: string;
  path: string;
  intent: "save" | "restore";
  data: unknown;
}

export function storePendingSave(draft: PendingSaveDraft) {
  sessionStorage.setItem(PENDING_SAVE_KEY, JSON.stringify(draft));
}

export function peekPendingSave(path: string): PendingSaveDraft | null {
  const raw = sessionStorage.getItem(PENDING_SAVE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as PendingSaveDraft;
    return parsed.version === 1 && parsed.path === path ? parsed : null;
  } catch {
    sessionStorage.removeItem(PENDING_SAVE_KEY);
    return null;
  }
}

export function discardPendingSave(key: string, path: string) {
  const pending = peekPendingSave(path);
  if (pending?.key === key) sessionStorage.removeItem(PENDING_SAVE_KEY);
}

export function takePendingSave(key: string, path: string): PendingSaveDraft | null {
  const raw = sessionStorage.getItem(PENDING_SAVE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as PendingSaveDraft;
    if (parsed.version !== 1 || parsed.key !== key || parsed.path !== path) return null;
    sessionStorage.removeItem(PENDING_SAVE_KEY);
    return parsed;
  } catch {
    sessionStorage.removeItem(PENDING_SAVE_KEY);
    return null;
  }
}
