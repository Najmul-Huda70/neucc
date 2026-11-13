"use client";

import React from "react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { User } from "lucide-react";
import { cn } from "@/lib/utils";

export interface UserAvatarProps {
  image?: string | null;
  name?: string | null;
  className?: string;
  iconClassName?: string;
  alt?: string;
  id?: string;
}

export function UserAvatar({
  image,
  name,
  className,
  iconClassName,
  alt,
}: UserAvatarProps) {
  const displayName = name?.trim() || "User";

  return (
    <Avatar
      className={cn(
        "shrink-0 select-none bg-(--stat-card-bg) border border-(--border-color)",
        className
      )}
    >
      {image && (
        <AvatarImage
          src={image}
          alt={alt || displayName}
          className="h-full w-full object-cover"
        />
      )}
      <AvatarFallback className="flex h-full w-full items-center justify-center bg-(--stat-card-bg) text-(--text-muted)">
        <User className={cn("h-[52%] w-[52%] stroke-[2]", iconClassName)} />
      </AvatarFallback>
    </Avatar>
  );
}

export default UserAvatar;
