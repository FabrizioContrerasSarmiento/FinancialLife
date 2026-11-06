import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FinLife UMAI | Tu dinero. Tu plan. Tu futuro.",
  description: "Educación financiera para entender tu dinero y pensar tu futuro. Proyecto académico de UMAI.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="es-AR"><body>{children}</body></html>;
}
