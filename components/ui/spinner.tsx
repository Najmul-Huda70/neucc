import * as React from "react";
import { Loader2 } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const spinnerVariants = cva("animate-spin shrink-0", {
  variants: {
    size: {
      xs: "w-3 h-3",
      sm: "w-4 h-4",
      md: "w-5 h-5",
      lg: "w-7 h-7 stroke-[2.5]",
      xl: "w-9 h-9 stroke-[2.5]",
    },
    variant: {
      default: "text-current",
      primary: "text-(--btn-primary-bg)",
      muted: "text-(--text-muted)",
      white: "text-white",
    },
  },
  defaultVariants: {
    size: "sm",
    variant: "default",
  },
});

export interface SpinnerProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof spinnerVariants> {
  label?: string;
}

const Spinner = React.forwardRef<HTMLSpanElement, SpinnerProps>(
  (
    { className, size, variant, label = "Loading...", children, ...props },
    ref
  ) => {
    return (
      <span
        ref={ref}
        role="status"
        aria-label={label}
        className={cn(
          "inline-flex items-center justify-center gap-2",
          className
        )}
        {...props}
      >
        <Loader2 className={cn(spinnerVariants({ size, variant }))} />
        {children && <span>{children}</span>}
        <span className="sr-only">{label}</span>
      </span>
    );
  }
);
Spinner.displayName = "Spinner";

export { Spinner, spinnerVariants };
