import { notFound } from "next/navigation";
import EventForm from "@/components/dashboard/events/EventForm";
import { getDashboardEventBySlug } from "@/lib/services/events";
import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = await getDashboardEventBySlug(slug);

  if (!event) {
    return {
      title: "Event Not Found — NEUCC Dashboard",
    };
  }

  return {
    title: `Edit ${event.title} — NEUCC Dashboard`,
  };
}

export const dynamic = "force-dynamic";

export default async function EditEventPage({ params }: PageProps) {
  const { slug } = await params;
  const event = await getDashboardEventBySlug(slug);

  if (!event) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edit Event"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Events", href: "/dashboard/events" },
          { label: event.title, href: `/dashboard/events/${event.slug}` },
          { label: "Edit" },
        ]}
      />

      <EventForm event={event} />
    </div>
  );
}