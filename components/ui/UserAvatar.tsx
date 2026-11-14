"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
  const [hasError, setHasError] = useState(false);
  const displayName = name?.trim() || "User";

  return (
    <Avatar
      className={cn(
        "relative shrink-0 select-none overflow-hidden bg-(--stat-card-bg) border border-(--border-color)",
        className
      )}
    >
      {image && !hasError ? (
        <Image
          src={image}
          alt={alt || displayName}
          fill
          sizes="96px"
          className="object-cover"
          onError={() => setHasError(true)}
        />
      ) : (
        <AvatarFallback className="flex h-full w-full items-center justify-center bg-(--stat-card-bg) text-(--text-muted)">
          <User className={cn("h-[52%] w-[52%] stroke-[2]", iconClassName)} />
        </AvatarFallback>
      )}
    </Avatar>
  );
}

export default UserAvatar;
