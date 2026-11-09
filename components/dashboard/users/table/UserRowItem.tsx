"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import { RoleBadge, StatusBadge } from "./UserBadges";
import { UserRow } from "../UsersTable";

export function getUiAvatarUrl(name: string): string {
  const formattedName = encodeURIComponent(name?.trim() || "User");
  return `https://ui-avatars.com/api/?name=${formattedName}&background=random&color=fff&size=128&bold=true`;
}

export function UserAvatar({
  name,
  image,
  className = "h-9 w-9 text-xs",
}: {
  name: string;
  image?: string | null;
  id?: string;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);
  const [uiAvatarError, setUiAvatarError] = useState(false);

  const initial = (name?.trim()?.charAt(0) || "U").toUpperCase();

  // 1. If custom user image exists and has not failed, display it
  if (image && !imgError) {
    return (
      <div className={`relative shrink-0 overflow-hidden rounded-full border border-(--border-color) bg-(--card-bg) shadow-2xs ${className}`}>
        <img
          src={image}
          alt={name}
          className="h-full w-full object-cover rounded-full"
          onError={() => setImgError(true)}
        />
      </div>
    );
  }

  // 2. If image is null/empty or failed, generate image from ui-avatars.com
  if (!uiAvatarError) {
    const uiAvatarUrl = getUiAvatarUrl(name);
    return (
      <div className={`relative shrink-0 overflow-hidden rounded-full border border-(--border-color) bg-(--card-bg) shadow-2xs ${className}`}>
        <img
          src={uiAvatarUrl}
          alt={name}
          className="h-full w-full object-cover rounded-full"
          onError={() => setUiAvatarError(true)}
        />
      </div>
    );
  }

  // 3. Fallback if ui-avatars fails (e.g. offline)
  return (
    <div className={`shrink-0 rounded-full border border-(--border-color) bg-(--btn-secondary-bg) text-(--text-secondary) flex items-center justify-center font-bold select-none shadow-2xs ${className}`}>
      {initial}
    </div>
  );
}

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
          <div className="flex items-center gap-3">
            <UserAvatar name={user.name} image={user.image} id={user.userId} />
            <div className="min-w-0">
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
            </div>
          </div>
        </td>
        <td className="p-3 text-(--text-secondary)">{user.email}</td>
        <td className="p-3 text-center">
          <div className="flex justify-center">
            <RoleBadge role={user.role} onClick={onRoleClick} />
          </div>
        </td>
        <td className="p-3 text-center">
          <div className="flex justify-center">
            <StatusBadge status={user.status} onClick={onStatusClick} />
          </div>
        </td>
        <td className="p-3 text-center">
          <div className="flex justify-center">
            <button
              type="button"
              onClick={onDeleteClick}
              disabled={isBusy}
              title="Delete User"
              aria-label="Delete User"
              className="hover:text-(--text-important) cursor-pointer"
            >
              <Trash2 size={15} />
            </button>
          </div>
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
      className="relative rounded-md border border-(--btn-secondary-border) bg-(--card-bg) p-4 space-y-3"
    >
      {/* Delete action at top-right */}
      <button
        type="button"
        onClick={onDeleteClick}
        disabled={isBusy}
        title="Delete User"
        aria-label="Delete User"
        className="absolute top-3 right-3 p-1.5 rounded-md text-(--text-important) hover:bg-(--text-important)/10 transition-colors disabled:opacity-50 cursor-pointer inline-flex items-center justify-center"
      >
        <Trash2 size={15} />
      </button>

      {/* Profile Section (Center-aligned) */}
      <div className="flex flex-col items-center text-center space-y-2">
        <UserAvatar
          name={user.name}
          image={user.image}
          id={user.userId}
          className="h-12 w-12 text-sm shadow-sm"
        />

        <div className="space-y-1 max-w-full">
          {/* Row 1: Name */}
          <p className="font-semibold text-sm text-(--text-primary) truncate">
            {user.name}
          </p>

          {/* Row 2: User ID */}
          <div>
            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-md bg-(--stat-card-bg) text-(--text-secondary) border border-(--btn-secondary-border)">
              {user.userId}
            </span>
          </div>

          {/* Row 3: Email */}
          <p className="text-[11px] text-(--text-secondary) truncate max-w-full">
            {user.email}
          </p>
        </div>

        {/* Row 4: Assigned post with committee or session */}
        {postTitles ? (
          <p className="text-[11px] font-medium text-(--text-secondary) leading-snug">
            {postTitles}
          </p>
        ) : user.session ? (
          <p className="text-[11px] text-(--text-secondary)">
            Session: <span className="font-medium text-(--text-primary)">{user.session}</span>
          </p>
        ) : null}
      </div>

      {/* Role and Status at the bottom (No footer divider) */}
      <div className="flex items-center justify-center gap-2 pt-1">
        <RoleBadge role={user.role} onClick={onRoleClick} />
        <StatusBadge status={user.status} onClick={onStatusClick} />
      </div>
    </motion.div>
  );
}
