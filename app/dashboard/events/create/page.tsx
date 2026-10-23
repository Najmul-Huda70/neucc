import EventForm from "@/components/dashboard/events/EventForm";
import { getActiveCommittee } from "@/lib/services";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Event — NEUCC Dashboard",
};

export const dynamic = "force-dynamic";

export default async function CreateEventPage() {
  const activeCommittee = await getActiveCommittee();

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-(--bg-app) px-4 pt-6 pb-12 text-(--text-primary) sm:px-6">
      <EventForm activeCommittee={activeCommittee} />
    </div>
  );
}