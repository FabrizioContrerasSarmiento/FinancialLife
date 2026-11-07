import type { CurrencyCode } from "@/lib/currency/types";
export type TransactionInput = {
  currency: CurrencyCode;
  unit: "major";
  type: "income" | "expense";
  amount: number;
  category: string;
  description: string;
  date: string;
};
export type Transaction = TransactionInput & { id: string };
