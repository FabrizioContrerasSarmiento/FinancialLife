import type { Metadata } from "next";
import { SessionBoundary } from "@/components/session-boundary";
import Client from "./client";

export const metadata: Metadata = {
  title: "Mis guardados | FinancialLife UMAI",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <SessionBoundary required><Client /></SessionBoundary>;
}
