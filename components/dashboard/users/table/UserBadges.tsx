"use client";

import React from "react";
import { Shield, ShieldAlert, User } from "lucide-react";
import { Role, Status } from "@/lib/types";

const roleConfig: Record<
  string,
  { label: string; icon: typeof User; colorClass: string; iconColor: string }
> = {
  ADMIN: {
    label: "Admin",
    icon: ShieldAlert,
    colorClass: "text-rose-600 dark:text-rose-400 font-semibold",
    iconColor: "text-rose-500",
  },
  MODERATOR: {
    label: "Moderator",
    icon: Shield,
    colorClass: "text-(--btn-primary-bg) font-semibold",
    iconColor: "text-(--btn-primary-bg)",
  },
  MEMBER: {
    label: "Member",
    icon: User,
    colorClass: "text-(--text-secondary) font-medium",
    iconColor: "text-(--text-muted)",
  },
};

export function RoleBadge({
  role,
}: {
  role: Role | string;
  onClick?: () => void;
}) {
  const normalizedRole = (role || "MEMBER").toUpperCase();
  const config = roleConfig[normalizedRole] || roleConfig.MEMBER;
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs select-none ${config.colorClass}`}
    >
      <Icon size={14} className={`shrink-0 ${config.iconColor}`} />
      <span>{config.label}</span>
    </span>
  );
}

const statusConfig: Record<
  string,
  { label: string; dotClass: string; textClass: string }
> = {
  ACTIVE: {
    label: "Active",
    dotClass: "bg-emerald-500",
    textClass: "text-emerald-600 dark:text-emerald-400 font-medium",
  },
  DEACTIVATED: {
    label: "Deactivated",
    dotClass: "bg-amber-500",
    textClass: "text-amber-600 dark:text-amber-400 font-medium",
  },
  CLOSED: {
    label: "Closed",
    dotClass: "bg-rose-500",
    textClass: "text-rose-600 dark:text-rose-400 font-medium",
  },
};

export function StatusBadge({
  status,
}: {
  status: Status | string;
  onClick?: () => void;
}) {
  const normalizedStatus = (status || "ACTIVE").toUpperCase();
  const config = statusConfig[normalizedStatus] || statusConfig.ACTIVE;

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs select-none ${config.textClass}`}
    >
      <span className="relative flex h-2 w-2 shrink-0">
        {normalizedStatus === "ACTIVE" && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-40"></span>
        )}
        <span
          className={`relative inline-flex rounded-full h-2 w-2 ${config.dotClass}`}
        ></span>
      </span>
      <span>{config.label}</span>
    </span>
  );
}

