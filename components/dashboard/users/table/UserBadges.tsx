"use client";

import { Role, Status } from "@/lib/types";

const roleLabel = (r: Role | string) =>
  r === "MODERATOR" ? "Moderator" : r.charAt(0) + r.slice(1).toLowerCase();

export function RoleBadge({ role, onClick }: { role: Role | string; onClick: () => void }) {
  const styles: Record<string, string> = {
    ADMIN: "bg-(--text-important)/10 text-(--text-important) border-(--text-important)/30",
    MODERATOR: "bg-(--badge-bg) text-(--badge-text) border-(--badge-text)/30",
    MEMBER: "bg-(--stat-card-bg) text-(--text-secondary) border-(--btn-secondary-border)",
  };

  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-[10px] font-bold tracking-wide transition-transform hover:scale-105 cursor-pointer ${
        styles[role] || styles.MEMBER
      }`}
    >
      {roleLabel(role)}
    </button>
  );
}

export function StatusBadge({ status, onClick }: { status: Status | string; onClick: () => void }) {
  const statusStyles: Record<string, string> = {
    ACTIVE: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
    DEACTIVATED: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30",
    CLOSED: "bg-(--text-important)/10 text-(--text-important) border-(--text-important)/30",
  };

  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-[10px] font-bold tracking-wide transition-transform hover:scale-105 cursor-pointer ${
        statusStyles[status] || statusStyles.ACTIVE
      }`}
    >
      {status}
    </button>
  );
}