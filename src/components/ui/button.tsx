import React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "accent" | "outline" | "ghost" | "link";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      fullWidth = false,
      children,
      ...props
    },
    ref,
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-semibold transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed select-none tracking-tight";

    const variants = {
      primary:
        "bg-electric-blue text-white hover:bg-deep-blue active:translate-y-px shadow-xs hover:shadow-technical",
      secondary: "bg-dark text-white hover:bg-deep-blue active:translate-y-px",
      accent:
        "bg-hot-orange text-white hover:brightness-110 active:translate-y-px shadow-xs",
      outline:
        "border border-line-strong bg-transparent text-dark hover:bg-soft-blue hover:border-electric-blue",
      ghost:
        "bg-transparent text-dark hover:bg-soft-blue hover:text-electric-blue",
      link: "bg-transparent text-electric-blue underline-offset-4 hover:underline p-0 h-auto font-medium",
    };

    const sizes = {
      sm: "text-xs px-3 py-1.5 rounded-xs gap-1.5 h-8",
      md: "text-sm px-5 py-2.5 rounded-sm gap-2 h-10",
      lg: "text-base px-7 py-3.5 rounded-sm gap-2.5 h-12 font-bold",
    };

    return (
      <button
        ref={ref}
        className={cn(
          baseStyles,
          variants[variant],
          sizes[size],
          fullWidth && "w-full",
          className,
        )}
        {...props}
      >
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";
