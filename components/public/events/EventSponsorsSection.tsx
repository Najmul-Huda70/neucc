"use client";

import Image from "next/image";

export type PublicEventSponsor = {
  id: string;
  tier?: string | null;
  sponsor: {
    sponsorId: string;
    name: string;
    logoUrl?: string | null;
    website?: string | null;
  };
};

type EventSponsorsSectionProps = {
  sponsors: PublicEventSponsor[];
};

function SponsorTile({ item }: { item: PublicEventSponsor }) {
  const { sponsor } = item;

  const content = (
    <>
      <p className="mb-4 text-xs font-medium text-(--text-muted)">{item.tier || "Partner"}</p>
      <div className="flex h-14 w-full items-center justify-center" title={sponsor.name}>
        {sponsor.logoUrl ? (
          <Image
            src={sponsor.logoUrl}
            alt={sponsor.name}
            width={160}
            height={56}
            unoptimized
            className="max-h-12 w-auto max-w-full object-contain"
          />
        ) : (
          <span className="line-clamp-2 text-center text-sm font-semibold text-(--text-secondary)">
            {sponsor.name}
          </span>
        )}
      </div>
    </>
  );

  const baseClass =
    "flex flex-col items-center rounded-xl border border-(--border-color) bg-(--card-bg) p-5 text-center transition hover:border-(--btn-primary-bg)/40 hover:shadow-sm";

  return sponsor.website ? (
    <a href={sponsor.website} target="_blank" rel="noopener noreferrer" className={baseClass}>
      {content}
    </a>
  ) : (
    <div className={baseClass}>{content}</div>
  );
}

export default function EventSponsorsSection({ sponsors }: EventSponsorsSectionProps) {
  if (!sponsors || sponsors.length === 0) return null;

  return (
    <div className="w-full">
      <div className="mb-6 flex items-center justify-between gap-3 sm:mb-8">
        <h2 className="text-xl font-bold tracking-tight text-(--text-primary) sm:text-2xl">
          Supported by
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
        {sponsors.map((item) => (
          <SponsorTile key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}