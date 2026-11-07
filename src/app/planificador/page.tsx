import type { Metadata } from "next";
import Client from "./client";
import { SessionBoundary } from "@/components/session-boundary";
export const metadata: Metadata = { title: "Planificador de objetivos | FinancialLife UMAI" };
export default function Page() { return <SessionBoundary><Client /></SessionBoundary>; }
