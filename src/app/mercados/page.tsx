import type { Metadata } from "next";
import { MarketWorkspace } from "@/components/investment/market-workspace";
export const metadata: Metadata = { title: "Mercados y simuladores | FinancialLife UMAI" };
export default function Page() { return <MarketWorkspace />; }
