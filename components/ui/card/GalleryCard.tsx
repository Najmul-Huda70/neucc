"use client";

import React from "react";
import Image from "next/image";
import { Calendar, MapPin, Eye, EyeOff, MoreVertical, Edit3, Trash2 } from "lucide-react";
import Card from "./Card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type SourceGalleryImage = {
  galleryId: string;
  imageUrl: string;
  caption?: string | null;
  location?: string | null;
  date?: string | Date | null;
  isHero: boolean;
  isPublic: boolean;
  eventId?: string | null;
  event?: {
    eventId?: string;
    title: string;
    slug?: string;
  } | null;
};

export interface GalleryCardProps {
  image: SourceGalleryImage;
  onClick?: () => void;
  aspectRatio?: "4/3" | "2.25/1";
  showActions?: boolean;
  showVisibilityBadge?: boolean;
  priority?: boolean;
  onEdit?: (image: SourceGalleryImage) => void;
  onDelete?: (image: SourceGalleryImage) => void;
  className?: string;
}

export default function GalleryCard({
  image,
  onClick,
  aspectRatio = "4/3",
  showActions,
  showVisibilityBadge,
  priority = false,
  onEdit,
  onDelete,
  className = "",
}: GalleryCardProps) {
  const cardTitle = image.caption || image.event?.title || "Club Photo";
  const hasActions = (showActions !== false && Boolean(onEdit || onDelete)) || Boolean(showActions);
  const shouldShowVisibility = showVisibilityBadge ?? hasActions;
  const isClickable = Boolean(onClick);

  const aspectClass = aspectRatio === "2.25/1" ? "aspect-[2.25/1]" : "aspect-[4/3]";

  return (
    <div
      onClick={isClickable ? onClick : undefined}
      className={`h-full group ${isClickable ? "cursor-pointer" : "cursor-default"} ${className}`}
    >
      <Card
        padding="none"
        className="h-full flex flex-col justify-between overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-(--border-color)"
      >
        {/* Top Section: Image & Info */}
        <div className="flex flex-col flex-1 justify-between">
          <div>
            {/* Image Container */}
            <div className={`relative ${aspectClass} w-full overflow-hidden bg-(--bg-subtle)`}>
              <Image
                src={image.imageUrl}
                alt={cardTitle}
                fill
                priority={priority}
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />

              {/* Top-Left: Visibility Badge (Eye for public, EyeOff for hidden) */}
              {shouldShowVisibility && (
                <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5 pointer-events-none">
                  {image.isPublic ? (
                    <span className="flex items-center gap-1 rounded-md bg-(--card-bg)/90 border border-(--border-color)/60 backdrop-blur-md px-2 py-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 shadow-xs">
                      <Eye size={12} className="text-emerald-500 shrink-0" />
                      <span>Public</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 rounded-md bg-(--card-bg)/90 border border-(--border-color)/60 backdrop-blur-md px-2 py-1 text-[10px] font-semibold text-(--text-muted) shadow-xs">
                      <EyeOff size={12} className="text-(--text-muted) shrink-0" />
                      <span>Hidden</span>
                    </span>
                  )}
                </div>
              )}

              {/* Top-Right: Three-Dot Dropdown Menu */}
              {hasActions && (onEdit || onDelete) && (
                <div
                  className="absolute top-2.5 right-2.5 z-20"
                  onClick={(e) => e.stopPropagation()}
                >
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        className="flex h-7 w-7 items-center justify-center p-0 rounded-md bg-(--card-bg)/90 hover:bg-(--card-bg) border border-(--border-color)/60 text-(--text-primary) shadow-xs backdrop-blur-md transition-colors cursor-pointer outline-none focus:outline-none"
                        aria-label="Gallery Actions"
                      >
                        <MoreVertical size={15} />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="w-36 bg-(--card-bg) border border-(--border-color) shadow-md"
                    >
                      {onEdit && (
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            onEdit(image);
                          }}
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
                          onClick={(e) => {
                            e.stopPropagation();
                            onDelete(image);
                          }}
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
            </div>

            {/* Card Body Title & Event Information (Event shown at the bottom of image, inside body) */}
            <div className="p-3.5 space-y-1.5">
              {image.event && (
                <div className="flex items-center">
                  <span className="inline-flex items-center text-[10px] font-semibold text-(--text-secondary) bg-(--stat-card-bg) px-2 py-0.5 rounded border border-(--border-color) truncate max-w-full">
                    {image.event.title}
                  </span>
                </div>
              )}

              <h3 className="line-clamp-2 text-xs font-bold text-(--text-primary) group-hover:text-(--text-secondary) transition-colors">
                {cardTitle}
              </h3>
            </div>
          </div>
        </div>

        {/* Footer Meta Details (Always stays at bottom aligned) */}
        <div className="mx-3.5 mb-3.5 flex items-center justify-between min-h-[28px] text-[11px] text-(--text-muted) pt-2 border-t border-(--border-color)">
          {image.location ? (
            <span className="flex items-center gap-1">
              <MapPin size={12} className="text-(--text-secondary) shrink-0" />
              <span className="truncate max-w-[120px]">{image.location}</span>
            </span>
          ) : (
            <span />
          )}

          {image.date ? (
            <span className="flex items-center gap-1 font-mono">
              <Calendar size={12} className="shrink-0" />
              {new Date(image.date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          ) : (
            <span />
          )}
        </div>
      </Card>
    </div>
  );
}
