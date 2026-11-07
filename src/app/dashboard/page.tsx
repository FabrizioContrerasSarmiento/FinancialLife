import type { Metadata } from "next";
import PlanningDashboard from "@/components/planning-dashboard";
import { SessionBoundary } from "@/components/session-boundary";
export const metadata: Metadata = { title: "Dashboard | FinancialLife UMAI", robots: { index:false, follow:false } };
export default function Page(){ return <SessionBoundary required><PlanningDashboard /></SessionBoundary>; }
