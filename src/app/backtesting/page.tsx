import type { Metadata } from "next";
import Client from "./client";
export const metadata: Metadata = { title: "Backtesting educativo | FinancialLife UMAI" };
export default function Page() { return <Client />; }
