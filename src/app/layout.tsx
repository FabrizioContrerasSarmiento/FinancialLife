import type { Metadata } from "next";
import "./globals.css";
import "./finance.css";
import { AuthProvider } from "@/components/auth-context";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export const metadata: Metadata = {
  title: "FinLife UMAI | Tu dinero. Tu plan. Tu futuro.",
  description: "Educación financiera para entender tu dinero y pensar tu futuro. Proyecto académico de UMAI.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="es-AR"><body><AuthProvider><Header />{children}<Footer /></AuthProvider></body></html>;
}
