"use client";

import { useState } from "react";
import Image from "next/image";
import { getInitials } from "./sponsors-hero.utils";

const OPTIMIZABLE_HOSTS = new Set([
  "images.unsplash.com",
  "res.cloudinary.com",
  "i.ibb.co",
]);

function canOptimize(url: string): boolean {
  if (url.startsWith("/") || url.startsWith("data:")) return true;
  try {
    const parsed = new URL(url);
    return OPTIMIZABLE_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

type SponsorLogoProps = {
  name: string;
  src: string | null;
  className?: string;
  fallbackClassName?: string;
  /** What to show when there is no logo (or it fails to load). */
  fallback?: "initials" | "name";
  width?: number;
  height?: number;
};

// Tiny client island: only needed so a broken logo URL falls back to initials.
export default function SponsorLogo({
  name,
  src,
  className = "",
  fallbackClassName = "size-14 rounded-xl text-lg",
  fallback = "initials",
  width = 56,
  height = 56,
}: SponsorLogoProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    if (fallback === "name") {
      return (
        <span className={`text-center font-semibold text-slate-700 ${fallbackClassName}`}>
          {name}
        </span>
      );
    }
    return (
      <span
        aria-hidden
        className={`flex items-center justify-center bg-teal-50 font-medium text-teal-700 ${fallbackClassName}`}
      >
        {getInitials(name)}
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt={`${name} logo`}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      unoptimized={!canOptimize(src)}
      onError={() => setFailed(true)}
      className={`object-contain ${className}`}
    />
  );
}