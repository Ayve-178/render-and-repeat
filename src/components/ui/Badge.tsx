import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

type BadgeVariant = "default" | "accent" | "fast" | "slow" | "outline";

const variantClasses: Record<BadgeVariant, string> = {
  default: "bg-surface-muted text-muted",
  accent: "bg-accent/10 text-accent ring-1 ring-inset ring-accent/20",
  fast: "bg-fast/10 text-fast ring-1 ring-inset ring-fast/20",
  slow: "bg-slow/10 text-slow ring-1 ring-inset ring-slow/20",
  outline: "border border-border text-muted",
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider",
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
