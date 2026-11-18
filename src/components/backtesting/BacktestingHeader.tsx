import Link from "next/link";
import { ArrowUpRight, History, ShieldAlert, Sparkles } from "lucide-react";
import { FinanceHeader } from "@/components/ui/finance-header";

export interface BacktestingHeaderProps {
  dataSourceNotice?: string;
  isDemonstrationData?: boolean;
}

export function BacktestingHeader({
  dataSourceNotice,
  isDemonstrationData = true,
}: BacktestingHeaderProps) {
  return (
    <div className="space-y-4">
      <FinanceHeader
        eyebrow="Backtesting educativo"
        title="¿Qué habría pasado si...?"
        description="Definí una estrategia, sus aportes, activo o cartera y período. Revisá evolución, capital aportado, rendimiento y caídas en el tiempo. El modo demostración utiliza series de ejemplo, no históricos verificados."
        icon={History}
      >
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-900">
          <ShieldAlert size={15} className="shrink-0" aria-hidden="true" />
          {isDemonstrationData ? "Datos de demostración (2020–2025)" : "Datos de proveedor externo"}
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary">
          <Sparkles size={15} className="text-electric-blue" aria-hidden="true" />
          100% educativo · Sin registro
        </span>
      </FinanceHeader>

      <Link href="/mercados" className="group inline-flex items-center gap-1.5 text-sm font-bold text-electric-blue hover:underline">
        Explorar y comparar activos o carteras en Mercados <ArrowUpRight className="finance-arrow" size={16} aria-hidden="true" />
      </Link>

      <div className="flex flex-col gap-2 text-xs leading-relaxed text-text-secondary">
        <p>
          Los resultados históricos no garantizan resultados futuros. Esta herramienta es de carácter exclusivamente educativo y no constituye una recomendación de inversión.
        </p>
        {dataSourceNotice && <span className="font-mono break-words">Fuente: {dataSourceNotice}</span>}
      </div>
    </div>
  );
}
