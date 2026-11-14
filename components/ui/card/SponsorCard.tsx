"use client";

import React from "react";
import Image from "next/image";
import { Handshake } from "lucide-react";
import Card from "./Card";

export interface SponsorItem {
  sponsorId: string;
  name: string;
  logoUrl: string | null;
  website: string | null;
  _count?: {
    eventSponsors: number;
  };
}

export interface SponsorCardProps {
  sponsor: SponsorItem;
  showEventCount?: boolean;
  className?: string;
}

export default function SponsorCard({
  sponsor,
  showEventCount = false,
  className = "",
}: SponsorCardProps) {
  const eventCount = sponsor._count?.eventSponsors || 0;

  return (
    <Card
      padding="md"
      className={`group w-full h-32 flex flex-col items-center justify-center text-center border border-(--border-color) bg-(--card-bg) hover:border-(--btn-primary-bg)/50 hover:shadow-md transition-all duration-300 ${className}`}
    >
      {/* Fixed Image / Logo Container */}
      <div className="relative h-12 w-full flex items-center justify-center mb-2">
        {sponsor.logoUrl ? (
          <Image
            src={sponsor.logoUrl}
            alt={sponsor.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-contain filter grayscale group-hover:grayscale-0 transition-all duration-300"
          />
        ) : (
          <Handshake className="w-8 h-8 text-(--text-muted)" />
        )}
      </div>

      {/* Company Name with Website Link */}
      {sponsor.website ? (
        <a
          href={sponsor.website}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-bold text-(--text-primary) line-clamp-1 hover:text-(--btn-primary-bg) hover:underline transition-colors px-1"
        >
          {sponsor.name}
        </a>
      ) : (
        <h3 className="text-xs font-bold text-(--text-primary) line-clamp-1 px-1">
          {sponsor.name}
        </h3>
      )}

      {/* Event Count Info (Only shown if showEventCount is explicitly true) */}
      {showEventCount && (
        <p className="text-[10px] font-medium text-(--text-muted) mt-1">
          {eventCount}{" "}
          {eventCount === 1 ? "Event Sponsored" : "Events Sponsored"}
        </p>
      )}
    </Card>
  );
}
