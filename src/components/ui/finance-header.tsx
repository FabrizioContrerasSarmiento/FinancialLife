import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface FinanceHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
  children?: ReactNode;
}

export function FinanceHeader({ eyebrow, title, description, icon: Icon, children }: FinanceHeaderProps) {
  return (
    <header className="finance-hero finance-enter">
      <div className="min-w-0">
        <p className="finance-eyebrow">{eyebrow}</p>
        <h1 className="finance-title">{title}</h1>
        <p className="finance-intro">{description}</p>
        {children && <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">{children}</div>}
      </div>
      <div className="finance-hero-art" aria-hidden="true">
        <Icon size={42} strokeWidth={1.55} />
      </div>
    </header>
  );
}
