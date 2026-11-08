"use client";

import { motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import { RoleBadge, StatusBadge } from "./UserBadges";
import { UserRow } from "../UsersTable";

// Helper to extract post titles
export function getPostTitles(u: UserRow): string | null {
  if (u.user_posts && u.user_posts.length > 0) {
    const titles = u.user_posts
      .map((up) => {
        const title = up.post?.postTitle;
        if (!title) return null;
        if (up.committee?.type && up.committee?.year) {
          const typeStr =
            up.committee.type.charAt(0) + up.committee.type.slice(1).toLowerCase();
          return `${title} (${typeStr} '${String(up.committee.year).slice(-2)})`;
        }
        return title;
      })
      .filter(Boolean)
      .join(", ");
    return titles || null;
  }
  if (u.posts && u.posts.length > 0) {
    return u.posts.map((p) => p.postTitle).join(", ");
  }
  return null;
}

interface UserRowItemProps {
  user: UserRow;
  isBusy: boolean;
  viewMode: "desktop" | "mobile";
  onRoleClick: () => void;
  onStatusClick: () => void;
  onDeleteClick: () => void;
}

export default function UserRowItem({
  user,
  isBusy,
  viewMode,
  onRoleClick,
  onStatusClick,
  onDeleteClick,
}: UserRowItemProps) {
  const postTitles = getPostTitles(user);
  if (viewMode === "desktop") {
    return (
      <motion.tr
        layout
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="border-t border-(--btn-secondary-border) text-(--text-primary)"
      >
        <td className="p-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-semibold text-(--text-primary)">{user.name}</span>
            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-md bg-(--stat-card-bg) text-(--text-secondary) border border-(--btn-secondary-border)">
              {user.userId}
            </span>
          </div>
          {postTitles ? (
            <div className="text-[10px] font-normal text-(--text-secondary)">{postTitles}</div>
          ) : user.session ? (
            <div className="text-[10px] font-normal text-(--text-secondary)">Session: {user.session}</div>
          ) : null}
        </td>
        <td className="p-3 text-(--text-secondary)">{user.email}</td>
        <td className="p-3">
          <RoleBadge role={user.role} onClick={onRoleClick} />
        </td>
        <td className="p-3">
          <StatusBadge status={user.status} onClick={onStatusClick} />
        </td>
        <td className="p-3 text-right">
          <button
            type="button"
            onClick={onDeleteClick}
            disabled={isBusy}
            title="Delete User"
            aria-label="Delete User"
            className="p-1.5 rounded-lg hover:text-red-500 text-(--text-important) hover:bg-(--text-important)/10 transition-colors disabled:opacity-50 cursor-pointer inline-flex items-center justify-center"
          >
            <Trash2 size={15} />
          </button>
        </td>
      </motion.tr>
    );
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className="rounded-2xl border border-(--btn-secondary-border) bg-(--card-bg) p-4 space-y-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <p className="font-semibold text-sm text-(--text-primary) truncate">{user.name}</p>
            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-md bg-(--stat-card-bg) text-(--text-secondary) border border-(--btn-secondary-border)">
              {user.userId}
            </span>
          </div>
          <p className="text-[11px] text-(--text-secondary) truncate">{user.email}</p>
          {postTitles && (
            <p className="text-[10px] text-(--text-secondary) mt-0.5">{postTitles}</p>
          )}
        </div>
        <StatusBadge status={user.status} onClick={onStatusClick} />
      </div>
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-(--btn-secondary-border)">
        <RoleBadge role={user.role} onClick={onRoleClick} />
        <button
          type="button"
          onClick={onDeleteClick}
          disabled={isBusy}
          title="Delete User"
          aria-label="Delete User"
          className="p-1.5 rounded-lg text-(--text-important) hover:bg-(--text-important)/10 transition-colors disabled:opacity-50 cursor-pointer inline-flex items-center justify-center"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </motion.div>
  );
}