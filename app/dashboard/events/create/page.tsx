import EventForm from "@/components/dashboard/events/EventForm";
import { getActiveCommittee } from "@/lib/services";
import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";

export const metadata: Metadata = {
  title: "Create Event — NEUCC Dashboard",
};

export const dynamic = "force-dynamic";

export default async function CreateEventPage() {
  const activeCommittee = await getActiveCommittee();

  return (
    <div className="space-y-6">
      {/* ⚡ Standard Dashboard Page Header with Breadcrumbs */}
      <PageHeader
        title="Create Event"
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Events", href: "/dashboard/events" },
          { label: "Create" },
        ]}
      />

      <EventForm activeCommittee={activeCommittee} />
    </div>
  );
}