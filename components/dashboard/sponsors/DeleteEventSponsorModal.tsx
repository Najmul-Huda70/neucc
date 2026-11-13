"use client";
import {
  Button,
  Input,
  Modal,
} from "@/components/ui";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  eventTitle: string;
};

export default function DeleteEventSponsorModal({
  isOpen,
  onClose,
  onConfirm,
  eventTitle,
}: Props) {
  const [typedTitle, setTypedTitle] = useState("");
  const [loading, setLoading] = useState(false);

  const handleDeleteConfirm = async () => {
    if (typedTitle !== eventTitle) return;
    try {
      setLoading(true);
      await onConfirm();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setTypedTitle("");
    }
  };

  const isMatched = typedTitle === eventTitle;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Confirm Removal"
      description="Remove sponsor association from event"
      maxWidth="md"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 text-xs">
          <AlertTriangle size={18} className="shrink-0 mt-0.5" />
          <p>
            Are you sure you want to remove this sponsor from{" "}
            <strong>{eventTitle}</strong>? This action cannot be undone.
          </p>
        </div>

        <div>
          <label className="block text-xs font-medium text-(--text-secondary) mb-1.5">
            Type <span className="font-bold text-(--text-primary)">{eventTitle}</span> to confirm:
          </label>
          <Input
            type="text"
            value={typedTitle}
            onChange={(e) => setTypedTitle(e.target.value)}
            placeholder="Enter event title exactly"
            className="w-full"
          />
        </div>

        <div className="flex justify-end gap-3 pt-3 border-t border-(--border-color)">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            disabled={!isMatched || loading}
            isLoading={loading}
            onClick={handleDeleteConfirm}
          >
            Remove Sponsor
          </Button>
        </div>
      </div>
    </Modal>
  );
}
