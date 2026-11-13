"use client";

import React from "react";
import Card from "@/components/ui/card/Card";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { MoreVertical, Edit3, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface MessageItem {
  messageId: string;
  role: "CHAIRMAN" | "ADVISOR";
  name: string;
  designation: string;
  photoUrl: string | null;
  displayOrder: number;
  message: string;
  createdAt?: string | Date;
}

export interface MessageCardProps<T extends MessageItem = MessageItem> {
  item: T;
  showActions?: boolean;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  className?: string;
}

export default function MessageCard<T extends MessageItem = MessageItem>({
  item,
  showActions,
  onEdit,
  onDelete,
  className = "",
}: MessageCardProps<T>) {
  // If showActions is not explicitly false, show actions when onEdit or onDelete is provided
  const hasActions = showActions !== false && Boolean(onEdit || onDelete);

  return (
    <Card
      padding="lg"
      className={`relative h-full flex flex-col justify-between items-center text-center group ${className}`}
    >
      {/* Top Right Three-Dot Actions Dropdown (No background, theme gray/black icon) */}
      {hasActions && (
        <div className="absolute top-3.5 right-3.5 z-10">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center p-0 bg-transparent hover:bg-transparent border-none shadow-none text-(--text-muted) hover:text-(--text-primary) opacity-90 sm:opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100 data-[state=open]:text-(--text-primary) transition-all duration-200 cursor-pointer outline-none focus:outline-none"
                aria-label="Message Actions"
              >
                <MoreVertical size={18} className="transition-transform hover:scale-110" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-36 bg-(--card-bg) border border-(--border-color) shadow-md"
            >
              {onEdit && (
                <DropdownMenuItem
                  onClick={() => onEdit(item)}
                  className="cursor-pointer text-(--text-primary) hover:bg-(--stat-card-bg) focus:bg-(--stat-card-bg) transition-colors"
                >
                  <Edit3 className="mr-2 h-4 w-4 text-(--text-secondary)" />
                  <span>Edit</span>
                </DropdownMenuItem>
              )}
              {onEdit && onDelete && (
                <DropdownMenuSeparator className="bg-(--border-color)" />
              )}
              {onDelete && (
                <DropdownMenuItem
                  onClick={() => onDelete(item)}
                  className="text-(--text-important) focus:text-(--text-important) hover:bg-rose-500/10 focus:bg-rose-500/10 cursor-pointer transition-colors"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  <span>Delete</span>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      <div className="flex flex-col items-center w-full space-y-4">
        {/* Centered Profile Avatar */}
        <div className="flex justify-center">
          <UserAvatar
            image={item.photoUrl}
            name={item.name}
            className="h-20 w-20 sm:h-24 sm:w-24 border-2 border-emerald-500/20 shadow-xs"
          />
        </div>

        {/* Name & Designation */}
        <div className="space-y-1">
          <h3 className="text-lg sm:text-xl font-bold text-(--text-primary) leading-snug">
            {item.name}
          </h3>
          <p className="text-xs sm:text-sm text-(--text-muted) font-medium">
            {item.designation}
          </p>
        </div>

        {/* Quotation Message */}
        <p className="text-xs sm:text-sm leading-relaxed text-(--text-secondary) italic pt-2 max-w-prose">
          &quot;{item.message}&quot;
        </p>
      </div>
    </Card>
  );
}
