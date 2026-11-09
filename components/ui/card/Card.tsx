import React from "react";
import Link from "next/link";

export interface CardProps {
  children: React.ReactNode;
  href?: string;
  className?: string;
  hoverEffect?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
  shadow?: "none" | "2xs" | "sm" | "md" | "lg" | "xl" | "2xl";
}

export default function Card({
  children,
  href,
  className = "",
  hoverEffect = true,
  padding = "md",
  shadow = "2xs",
}: CardProps) {
  // Base Structural Layout
  const baseClasses =
    "group relative rounded-sm border border-(--border-color) bg-(--card-bg) overflow-hidden transition-all duration-300";

  // Standardized Padding Sizes
  const paddingClasses = {
    none: "p-0",
    sm: "p-3.5 sm:p-4",
    md: "p-5 sm:p-6",
    lg: "p-6 sm:p-8",
  };

  // Standardized Shadow Sizes
  const shadowClasses = {
    none: "shadow-none",
    "2xs": "shadow-2xs",
    sm: "shadow-sm",
    md: "shadow-md",
    lg: "shadow-lg",
    xl: "shadow-xl",
    "2xl": "shadow-2xl",
  };

  // Shared Hover Interaction
  const hoverClasses = hoverEffect
    ? "hover:border-(--btn-primary-bg)/40 hover:bg-(--card-hover) hover:shadow-md hover:-translate-y-1"
    : "";

  const combinedClasses = `${baseClasses} ${paddingClasses[padding]} ${shadowClasses[shadow]} ${hoverClasses} ${className}`;

  if (href) {
    return (
      <Link href={href} className={`block ${combinedClasses}`}>
        {children}
      </Link>
    );
  }

  return <div className={combinedClasses}>{children}</div>;
}
