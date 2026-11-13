import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center max-w-full rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-(--focus-ring) select-none",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-(--btn-primary-bg) text-(--btn-primary-text) shadow-2xs",
        secondary:
          "border-(--btn-secondary-border) bg-(--stat-card-bg) text-(--text-secondary)",
        destructive:
          "border-transparent bg-rose-500/10 text-rose-500 border-rose-500/20",
        outline: "border-(--btn-secondary-border) text-(--text-primary)",
        success:
          "border-emerald-500/20 bg-emerald-500/10 text-emerald-500",
        warning:
          "border-amber-500/20 bg-amber-500/10 text-amber-500",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
