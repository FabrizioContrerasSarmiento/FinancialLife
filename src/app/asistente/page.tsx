import type { Metadata } from "next";
import Client from "./client";
import { SessionBoundary } from "@/components/session-boundary";
export const metadata: Metadata = { title: "Asistente financiero | FinancialLife UMAI" };
export default function Page() { return <SessionBoundary required><Client /></SessionBoundary>; }
