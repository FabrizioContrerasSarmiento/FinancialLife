'use client';

import React from 'react';
import Link from 'next/link';
import { Navigation } from '@/components/layout/navigation';

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-line-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo & Telemetry Indicator */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative flex items-center justify-center w-8 h-8 bg-dark text-white rounded-xs transition-transform group-hover:scale-105">
            <span className="font-extrabold font-mono text-sm tracking-tighter text-white">
              FL
            </span>
            {/* Kinetic orange accent edge */}
            <span className="absolute bottom-0 right-0 w-2.5 h-1 bg-hot-orange" />
          </div>

          <div className="flex flex-col">
            <span className="text-base font-extrabold tracking-tight text-dark flex items-center gap-1.5">
              FINANCIALLIFE
              <span className="inline-block w-1.5 h-1.5 bg-electric-blue rounded-full" />
            </span>
            <span className="font-mono text-[9px] uppercase tracking-widest text-text-muted -mt-1 hidden sm:inline-block">
              Financial Architecture · UMAI
            </span>
          </div>
        </Link>

        {/* Navigation */}
        <Navigation />
      </div>
    </header>
  );
}
