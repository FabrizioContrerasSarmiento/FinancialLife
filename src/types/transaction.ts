export type TransactionInput = {
  type: "income" | "expense";
  amount: number;
  category: string;
  description: string;
  date: string;
};
export type Transaction = TransactionInput & { id: string };
