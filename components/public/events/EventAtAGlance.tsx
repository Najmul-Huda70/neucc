"use client";

import type { ReactNode } from "react";

type EventAtAGlanceProps = {
  type: string;
  committee: { type: string; year: number };
  status?: string | null;
  formattedDate?: string | null;
  venue?: string | null;
};

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 py-4 first:pt-0 last:pb-0">
      <dt className="text-xs font-medium text-(--text-muted)">{label}</dt>
      <dd className="text-sm font-semibold text-(--text-primary)">{children}</dd>
    </div>
  );
}

export default function EventAtAGlance({
  type,
  committee,
  formattedDate,
  venue,
}: EventAtAGlanceProps) {
  return (
    <aside className="self-start rounded-2xl border border-(--border-color) bg-(--card-bg) p-5 sm:p-6 lg:sticky lg:top-24">
      <div className="mb-5 border-b border-(--border-color) pb-4">
        <h2 className="text-base font-bold tracking-tight text-(--text-primary)">At a glance</h2>
      </div>

      <dl className="divide-y divide-(--border-color)">
        <Row label="Event type">{type}</Row>

        <Row label="Committee">
          {committee?.type}
          <span className="font-normal text-(--text-muted)"> · {committee?.year}</span>
        </Row>

        {formattedDate && <Row label="Date">{formattedDate}</Row>}
        {venue && <Row label="Venue">{venue}</Row>}
      </dl>
    </aside>
  );
}