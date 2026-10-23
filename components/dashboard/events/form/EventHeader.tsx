"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";
import DeleteConfirmationModal from "@/components/ui/modal/DeleteConfirmationModal";
type EventHeaderProps = {
  event?: {
    eventId: string;
    title: string;
  } | null;
};

export default function EventHeader({ event }: EventHeaderProps) {
  const router = useRouter();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between gap-4 pb-2">
        {/* Left Side: Back Button & Title */}
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-(--text-primary)">
              {event ? "Edit Event" : "Create New Event"}
            </h1>
            
          </div>
        </div>

        {/* Right Side: Delete Button (Only shown in edit mode) */}
        {event && (
          <button
            type="button"
            onClick={() => setIsDeleteOpen(true)}
            className="flex items-center gap-2 rounded-sm bg-rose-500/5 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 px-3.5 py-2 text-xs font-semibold border border-rose-500/20 transition cursor-pointer"
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {event && (
        <DeleteConfirmationModal
          isOpen={isDeleteOpen}
          onClose={() => setIsDeleteOpen(false)}
          itemTitle={event.title}
          itemType="Event"
          apiEndpoint={`/api/events/${event.eventId}`}
          warningMessage="All related gallery photos and sponsor details will also be disconnected or removed."
          onSuccess={() => {
            router.push("/dashboard/events");
            router.refresh();
          }}
        />
      )}
    </>
  );
}