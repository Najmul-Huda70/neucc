import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Edit, ArrowLeft } from "lucide-react";

import EventHeader from "@/components/public/events/EventHeader";
import EventSponsorsSection from "@/components/public/events/EventSponsorsSection";
import EventDescriptionSection from "@/components/public/events/EventDescriptionSection";
import EventAtAGlance from "@/components/public/events/EventAtAGlance";
import EventGallerySection from "@/components/public/events/EventGallerySection";
import { getDashboardEventBySlug } from "@/lib/services/events";
import Button from "@/components/ui/Button";

type Props = {
  params: Promise<{ slug: string }>;
};

// Dynamic SEO Metadata Generation for Dashboard
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = await getDashboardEventBySlug(slug);

  if (!event) {
    return { title: "Event Not Found — NEUCC Dashboard" };
  }

  return {
    title: `${event.title} (Details) — NEUCC Dashboard`,
    description: event.shortDescription,
  };
}

function formatEventDate(startDate?: string | Date | null, endDate?: string | Date | null) {
  if (!startDate) return "N/A";
  const start = new Date(startDate);
  if (Number.isNaN(start.getTime())) return "N/A";

  const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" };
  const startFormatted = start.toLocaleDateString("en-US", opts);

  if (!endDate) return startFormatted;
  const end = new Date(endDate);
  if (Number.isNaN(end.getTime()) || start.toDateString() === end.toDateString()) return startFormatted;

  return `${startFormatted} - ${end.toLocaleDateString("en-US", opts)}`;
}

function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`mx-auto w-full max-w-7xl ${className}`}>{children}</div>
  );
}

function Section({ children, divider = true }: { children: ReactNode; divider?: boolean }) {
  return (
    <section className={`py-10 sm:py-14 ${divider ? "border-t border-(--border-color)" : ""}`}>
      {children}
    </section>
  );
}

export default async function DashboardEventDetailsPage({ params }: Props) {
  const { slug } = await params;

  // Fetch event using dashboard service (loads draft/published)
  const event = await getDashboardEventBySlug(slug);

  if (!event) {
    notFound();
  }

  const formattedDate = formatEventDate(event.startDate, event.endDate);
  const hasSponsors = event.eventSponsors && event.eventSponsors.length > 0;
  const hasGallery = event.galleries && event.galleries.length > 0;

  return (
    <main className="min-h-screen bg-(--bg-app) text-(--text-primary) pb-16">
      {/* ⚡ 1. Top Dashboard Header Bar */}
      <div className="sticky top-0 z-20 border-b border-(--border-color) bg-(--card-bg)/80 backdrop-blur-md py-3 shadow-2xs">
        <Container>
          <div className="flex items-center justify-between gap-4">
            {/* Left: Back Link & Title */}
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard/events"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-(--border-color) bg-(--card-bg) text-(--text-secondary) transition hover:bg-(--card-hover) hover:text-(--text-primary)"
                aria-label="Back to events"
              >
                <ArrowLeft size={16} />
              </Link>
              <div>
                <h1 className="text-base font-bold text-(--text-primary)">Event Details</h1>
                <p className="text-[11px] text-(--text-muted) hidden sm:block">
                  Previewing "{event.title}"
                </p>
              </div>
            </div>

            {/* Right: Edit Button */}
            <Link href={`/dashboard/events/${event.slug}/edit`}>
              <Button variant="primary" size="sm" className="flex items-center gap-2">
                <Edit size={14} />
                <span>Edit Event</span>
              </Button>
            </Link>
          </div>
        </Container>
      </div>

      {/* ⚡ 2. Main Event Content (Reused Public Layout Components) */}
      <article>
        {/* Banner & Header */}
        <EventHeader
          title={event.title}
          shortDescription={event.shortDescription}
          type={event.type}
          status={event.status}
          detailBannerUrl={event.detailBannerUrl}
          committee={event.committee}
          startDate={event.startDate}
          endDate={event.endDate}
          vanue={event.vanue}
        />

        {/* Main Details & At a Glance */}
        <Container className="py-10 sm:py-14">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_22rem] xl:gap-16">
            <div className="order-1 lg:order-2">
              <EventAtAGlance
                type={event.type}
                committee={event.committee}
                status={event.status}
                formattedDate={formattedDate}
                venue={event.vanue}
              />
            </div>

            <div className="order-2 min-w-0 lg:order-1">
              <EventDescriptionSection
                description={event.description}
              />
            </div>
          </div>
        </Container>

        {/* Gallery Section */}
        {hasGallery && (
          <Section>
            <Container>
              <EventGallerySection galleries={event.galleries} />
            </Container>
          </Section>
        )}

        {/* Sponsors Section */}
        {hasSponsors && (
          <Section>
            <Container>
              <EventSponsorsSection sponsors={event.eventSponsors} />
            </Container>
          </Section>
        )}
      </article>
    </main>
  );
}