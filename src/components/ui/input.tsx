import React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  prefixText?: string;
  suffixText?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = "text",
      label,
      error,
      hint,
      prefixText,
      suffixText,
      id,
      ...props
    },
    ref,
  ) => {
    const inputId =
      id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold uppercase tracking-wider text-dark"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {prefixText && (
            <span className="absolute left-3 font-mono text-xs text-text-muted select-none pointer-events-none">
              {prefixText}
            </span>
          )}
          <input
            id={inputId}
            type={type}
            ref={ref}
            className={cn(
              "w-full bg-white text-dark text-sm px-3.5 py-2.5 rounded-xs border border-line-subtle transition-all duration-150",
              "placeholder:text-text-muted/60",
              "focus:outline-none focus:border-electric-blue focus:ring-1 focus:ring-electric-blue",
              prefixText && "pl-10",
              suffixText && "pr-12",
              error && "border-error focus:border-error focus:ring-error",
              className,
            )}
            {...props}
          />
          {suffixText && (
            <span className="absolute right-3 font-mono text-xs text-text-muted select-none pointer-events-none">
              {suffixText}
            </span>
          )}
        </div>
        {error ? (
          <p className="text-xs text-error font-medium">{error}</p>
        ) : hint ? (
          <p className="text-xs text-text-muted">{hint}</p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = "Input";
