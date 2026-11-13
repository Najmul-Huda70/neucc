"use client";
import {
  Button,
  Checkbox,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  UserAvatar,
} from "@/components/ui";

import { motion } from "framer-motion";
import { Trash2, MoreHorizontal, Shield, UserCheck } from "lucide-react";
import { RoleBadge, StatusBadge } from "./UserBadges";
import { UserRow } from "./UsersTable";

export { UserAvatar };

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
  viewMode?: "desktop" | "mobile";
  isSelected?: boolean;
  onToggleSelect?: (event?: unknown) => void;
  onRoleClick: () => void;
  onStatusClick: () => void;
  onDeleteClick: () => void;
}

export default function UserRowItem({
  user,
  isBusy,
  isSelected = false,
  onToggleSelect,
  onRoleClick,
  onStatusClick,
  onDeleteClick,
}: UserRowItemProps) {
  const postTitles = getPostTitles(user);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className={`relative rounded-md border p-4 space-y-3 transition-colors ${
        isSelected
          ? "border-(--btn-primary-bg) bg-(--btn-primary-bg)/5"
          : "border-(--btn-secondary-border) bg-(--card-bg)"
      }`}
    >
      {/* Top Bar: Checkbox at top-left, Actions at top-right */}
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Checkbox
            checked={isSelected}
            onChange={onToggleSelect}
            aria-label={`Select ${user.name}`}
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 cursor-pointer"
              disabled={isBusy}
            >
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Actions</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-36">
            <DropdownMenuItem onClick={onRoleClick} className="cursor-pointer">
              <Shield className="mr-2 h-4 w-4 text-(--text-secondary)" />
              Change Role
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onStatusClick} className="cursor-pointer">
              <UserCheck className="mr-2 h-4 w-4 text-(--text-secondary)" />
              Change Status
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={onDeleteClick}
              className="text-rose-600 focus:text-rose-600 cursor-pointer"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete User
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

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
      <div className="flex items-center justify-center gap-3 pt-1">
        <RoleBadge role={user.role} />
        <span className="text-(--text-muted)/40 text-xs">•</span>
        <StatusBadge status={user.status} />
      </div>
    </motion.div>
  );
}
