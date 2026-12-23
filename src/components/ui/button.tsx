import * as React from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "outlineLight"
  | "ghost"
  | "buy"
  | "sell"
  | "danger"
  | "dangerGhost";

export type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-hover)] shadow-sm",
  secondary:
    "bg-[var(--color-ink)] text-white hover:bg-slate-800 shadow-sm",
  outline:
    "border border-[var(--color-border)] bg-white text-[var(--color-ink)] hover:bg-slate-50",
  outlineLight:
    "border border-slate-400/80 bg-transparent text-white hover:bg-white/10 hover:border-white",
  ghost:
    "bg-transparent text-[var(--color-ink-muted)] hover:bg-slate-100 hover:text-[var(--color-ink)]",
  buy:
    "bg-[var(--color-buy)] text-white hover:bg-emerald-700 shadow-sm",
  sell:
    "bg-[var(--color-sell)] text-white hover:bg-violet-800 shadow-sm",
  danger:
    "bg-[var(--color-danger)] text-white hover:bg-red-700 shadow-sm",
  dangerGhost:
    "bg-transparent text-[var(--color-danger)] hover:bg-red-50 hover:text-red-700",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-sm rounded-lg",
  md: "h-10 px-4 text-sm rounded-lg",
  lg: "h-12 px-6 text-base rounded-xl",
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    />
  );
}

