import * as React from "react";
import Link from "next/link";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 font-semibold select-none cursor-pointer disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] outline-none focus-visible:ring-2 focus-visible:ring-(--focus-ring) transition-all duration-200 rounded-md [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-(--btn-primary-bg) hover:bg-(--btn-primary-hover) text-(--btn-primary-text) shadow-xs hover:shadow-md",
        default:
          "bg-(--btn-primary-bg) hover:bg-(--btn-primary-hover) text-(--btn-primary-text) shadow-xs hover:shadow-md",
        secondary:
          "bg-(--btn-secondary-bg) hover:bg-(--btn-secondary-hover) border border-(--btn-secondary-border) text-(--btn-secondary-text)",
        outline:
          "bg-transparent border border-(--input-border) hover:border-(--btn-primary-bg) text-(--text-primary) hover:text-(--text-secondary) hover:bg-(--active-tab-bg)",
        "tab-active":
          "bg-(--active-tab-bg) text-(--active-tab-text) font-bold shadow-2xs",
        "tab-inactive":
          "bg-transparent text-(--text-muted) hover:text-(--text-primary) hover:bg-(--card-hover)",
        danger: "bg-rose-600 hover:bg-rose-700 text-white shadow-xs",
        destructive: "bg-rose-600 hover:bg-rose-700 text-white shadow-xs",
        ghost:
          "bg-transparent hover:bg-(--active-tab-bg) text-(--text-primary) hover:text-(--text-secondary)",
        link: "text-(--btn-primary-bg) underline-offset-4 hover:underline",
      },
      size: {
        sm: "px-3.5 py-1.5 text-xs gap-1.5 min-h-[32px]",
        md: "px-5 py-2.5 text-sm gap-2 min-h-[40px]",
        default: "px-5 py-2.5 text-sm gap-2 min-h-[40px]",
        lg: "px-6 py-3.5 text-base gap-2.5 min-h-[48px]",
        icon: "p-2 text-sm h-10 w-10 shrink-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  href?: string;
  isLoading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      href,
      asChild = false,
      isLoading = false,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const combinedClasses = cn(buttonVariants({ variant, size, className }));

    // If href is provided, render as Next.js Link
    if (href) {
      return (
        <Link href={href} className={combinedClasses} {...(props as any)}>
          {children}
        </Link>
      );
    }

    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={combinedClasses}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <span className="flex items-center gap-2">
            <Spinner size="sm" />
            <span>{children}</span>
          </span>
        ) : (
          children
        )}
      </Comp>
    );
  }
);
Button.displayName = "Button";

export default Button;
export { Button, buttonVariants };
