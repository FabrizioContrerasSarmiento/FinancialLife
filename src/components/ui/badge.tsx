import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'electric' | 'accent' | 'dark' | 'subtle' | 'outline' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md';
}

export function Badge({
  className,
  variant = 'subtle',
  size = 'md',
  children,
  ...props
}: BadgeProps) {
  const base =
    'inline-flex items-center font-mono font-medium uppercase tracking-wider select-none';

  const variants = {
    electric: 'bg-electric-blue text-white',
    accent: 'bg-hot-orange text-white',
    dark: 'bg-dark text-white',
    subtle: 'bg-soft-blue text-electric-blue border border-line-strong',
    outline: 'border border-line-strong text-text-secondary bg-transparent',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border border-amber-200',
    error: 'bg-rose-50 text-rose-700 border border-rose-200',
  };

  const sizes = {
    sm: 'text-[10px] px-1.5 py-0.5 rounded-xs',
    md: 'text-xs px-2.5 py-1 rounded-xs',
  };

  return (
    <span className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {children}
    </span>
  );
}
