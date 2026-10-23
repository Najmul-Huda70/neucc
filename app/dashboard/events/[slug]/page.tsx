import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Edit } from "lucide-react";

import EventHeader from "@/components/public/events/EventHeader";
import EventSponsorsSection from "@/components/public/events/EventSponsorsSection";
import EventDescriptionSection from "@/components/public/events/EventDescriptionSection";
import EventAtAGlance from "@/components/public/events/EventAtAGlance";
import EventGallerySection from "@/components/public/events/EventGallerySection";
import { getDashboardEventBySlug } from "@/lib/services/events";
import Button from "@/components/ui/Button";
import PageHeader from "@/components/dashboard/PageHeader";
import DeleteEventButton from "@/components/dashboard/events/DeleteEventButton";
import { getCurrentUser } from "@/lib/auth"; 
import { Role } from "@/lib/types"; 

type Props = {
  params: Promise<{ slug: string }>;
};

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

  return `${startFormatted} – ${end.toLocaleDateString("en-US", opts)}`;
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
  
  // ⚡ Parallel Fetching: Event Details & Current User
  const [event, currentUser] = await Promise.all([
    getDashboardEventBySlug(slug),
    getCurrentUser(),
  ]);

  if (!event) {
    notFound();
  }

  const formattedDate = formatEventDate(event.startDate, event.endDate);
  const hasSponsors = event.eventSponsors && event.eventSponsors.length > 0;
  const hasGallery = event.galleries && event.galleries.length > 0;

  // 🔒 Admin Check
  const isAdmin = currentUser?.role === Role.ADMIN;

  return (
    <div className="space-y-6 pb-16">
      {/* ⚡ Header Actions: Delete Button (Admin Only) + Edit Button */}
      <PageHeader
        title="Event Details"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Events", href: "/dashboard/events" },
          { label: event.title },
        ]}
        action={
          <div className="flex items-center gap-2">
            {/* 🛡️ কন্ডিশনাল রেন্ডারিং: শুধু Admin হলে Delete Button দেখাবে */}
            {isAdmin && (
              <DeleteEventButton eventId={event.eventId} eventTitle={event.title} />
            )}

            <Button
              variant="primary"
              size="sm"
              href={`/dashboard/events/${event.slug}/edit`}
              className="flex items-center gap-2"
            >
              <Edit size={14} />
              <span>Edit</span>
            </Button>
          </div>
        }
      />

      <article className="overflow-hidden rounded-md border border-(--border-color) bg-(--card-bg) shadow-xs">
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

        <div className="p-6 sm:p-10">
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
              <EventDescriptionSection description={event.description} />
            </div>
          </div>
        </div>

        {hasGallery && (
          <Section>
            <div className="px-6 sm:px-10">
              <EventGallerySection galleries={event.galleries} />
            </div>
          </Section>
        )}

        {hasSponsors && (
          <Section>
            <div className="px-6 sm:px-10">
              <EventSponsorsSection sponsors={event.eventSponsors} />
            </div>
          </Section>
        )}
      </article>
    </div>
  );
}