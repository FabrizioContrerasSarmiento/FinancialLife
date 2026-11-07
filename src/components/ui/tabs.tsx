"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface TabItem {
  id: string;
  label: string;
  count?: number | string;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  className?: string;
  variant?: "line" | "pills";
}

export function Tabs({
  tabs,
  activeTab,
  onChange,
  className,
  variant = "line",
}: TabsProps) {
  return (
    <div
      className={cn(
        "flex items-center overflow-x-auto border-b border-line-subtle",
        variant === "pills" &&
          "border-b-0 gap-1 bg-surface-subtle p-1 rounded-xs",
        className,
      )}
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;

        if (variant === "pills") {
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(tab.id)}
              className={cn(
                "px-3.5 py-1.5 text-xs font-semibold rounded-xs transition-all cursor-pointer whitespace-nowrap",
                isActive
                  ? "bg-dark text-white shadow-xs"
                  : "text-text-secondary hover:text-dark hover:bg-white/60",
              )}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className="ml-1.5 font-mono text-[10px] opacity-75">
                  ({tab.count})
                </span>
              )}
            </button>
          );
        }

        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={cn(
              "relative py-3 px-4 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap",
              isActive
                ? "text-electric-blue"
                : "text-text-secondary hover:text-dark",
            )}
          >
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span className="ml-1.5 font-mono text-[10px] opacity-70">
                {tab.count}
              </span>
            )}
            {isActive && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-electric-blue" />
            )}
          </button>
        );
      })}
    </div>
  );
}
