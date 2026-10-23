"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";
import DeleteConfirmationModal from "@/components/ui/modal/DeleteConfirmationModal";

type DeleteEventButtonProps = {
  eventId: string;
  eventTitle: string;
};

export default function DeleteEventButton({
  eventId,
  eventTitle,
}: DeleteEventButtonProps) {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSuccess = () => {
    // ডিলিট সফল হলে ইভেন্ট লিস্ট পেজে নিয়ে যাওয়া হবে
    router.push("/dashboard/events");
    router.refresh();
  };

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={() => setIsModalOpen(true)}
        className="flex items-center gap-2 border-rose-500/30 text-rose-600 hover:bg-rose-500/10 hover:border-rose-500/50 cursor-pointer"
      >
        <Trash2 size={14} />
        <span>Delete Event</span>
      </Button>

      {/* Reusable Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        itemTitle={eventTitle}
        itemType="Event"
        apiEndpoint={`/api/events/${eventId}`}
        warningMessage="All related gallery photos and sponsor records associated with this event will also be permanently removed."
        onSuccess={handleSuccess}
      />
    </>
  );
}