import { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getMessageById, getChairmanStatus } from "@/lib/services/messages";
import MessageForm from "@/components/dashboard/messages/MessageForm";
import PageHeader from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui";

interface EditPageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: "Edit Leadership Message | Dashboard - NEUCC",
  description: "Update leadership remarks or profile photo for NEU Computer Club.",
};

export const dynamic = "force-dynamic";

export default async function EditMessagePage({ params }: EditPageProps) {
  const { id } = await params;

  const message = await getMessageById(id);

  if (!message) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto py-4">
        <PageHeader
          title="Message Not Found"
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Messages", href: "/dashboard/messages" },
            { label: "Not Found" },
          ]}
        />
        <div className="border border-dashed border-(--border-color) rounded-2xl p-12 text-center bg-(--card-bg)">
          <h3 className="text-sm font-semibold text-(--text-primary)">
            Message Not Found
          </h3>
          <p className="text-xs text-(--text-muted) mt-1">
            The requested leadership message could not be found or has already been deleted.
          </p>
        </div>
      </div>
    );
  }

  // Check if another chairman message exists (excluding this one)
  const hasOtherChairman = await getChairmanStatus(id);

  return (
    <div className="py-2">
      <MessageForm initialData={message} hasChairman={hasOtherChairman} />
    </div>
  );
}
