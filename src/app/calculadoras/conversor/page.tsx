import type { Metadata } from "next";
import Client from "./client";
import { SessionBoundary } from "@/components/session-boundary";
export const metadata: Metadata = { title: "Conversor de monedas | FinancialLife UMAI" };
export default function Page() { return <SessionBoundary><Client /></SessionBoundary>; }
