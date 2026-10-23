import { notFound } from "next/navigation";
import EventForm from "@/components/dashboard/events/EventForm";
import { getDashboardEventBySlug } from "@/lib/services/events";
import type { Metadata } from "next";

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

  // ⚡ শুধুমাত্র ইভেন্ট ডাটা ফেচ করা হচ্ছে (অ্যাক্টিভ কমিটির ফেচ বাদ দেওয়া হয়েছে)
  const event = await getDashboardEventBySlug(slug);

  if (!event) {
    notFound();
  }

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-(--bg-app) px-4 pt-6 pb-12 text-(--text-primary) sm:px-6">
      <EventForm event={event} />
    </div>
  );
}