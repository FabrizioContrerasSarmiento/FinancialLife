import type { Metadata } from "next";
import { SessionBoundary } from "@/components/session-boundary";
import { Transactions } from "@/components/dashboard";
export const metadata:Metadata={title:"Movimientos | FinancialLife UMAI",robots:{index:false,follow:false}};
export default function Page(){return <SessionBoundary required><main><Transactions /></main></SessionBoundary>;}
