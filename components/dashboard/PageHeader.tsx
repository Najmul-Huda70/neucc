"use client";
import {
  Separator,
} from "@/components/ui";

import React from "react";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

type PageHeaderProps = {
  title: string | React.ReactNode;
  breadcrumbs?: BreadcrumbItem[];
  action?: React.ReactNode;
  children?: React.ReactNode; // Search, filters, or status tabs
};

export default function PageHeader({
  title,
  breadcrumbs,
  action,
  children,
}: PageHeaderProps) {
  return (
    <div className="space-y-3 pb-2">
      {/* 1. Breadcrumbs */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav className="flex items-center gap-1.5 text-xs text-(--text-muted)">
          {breadcrumbs.map((item, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <span>/</span>}
              {item.href ? (
                <a
                  href={item.href}
                  className="hover:text-(--text-primary) transition-colors"
                >
                  {item.label}
                </a>
              ) : (
                <span className="font-semibold text-(--text-primary)">
                  {item.label}
                </span>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}

      {/* 2. Title & Primary Right Action Button */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-bold tracking-tight text-(--text-primary) sm:text-2xl">
          {title}
        </h1>

        {action && (
          <div className="w-full sm:w-auto flex items-center gap-2">
            {action}
          </div>
        )}
      </div>

      {/* 3. Search & Filter Bar Section */}
      {children && (
        <>
          <Separator className="my-2" />
          <div className="pt-1">{children}</div>
        </>
      )}
    </div>
  );
}