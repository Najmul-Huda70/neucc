"use client";

import { useEffect, useState } from "react";
import Modal from "@/components/ui/modal/Modal";

export type StatusType = "ACTIVE" | "DEACTIVATED" | "CLOSED";

interface StatusChangeModalProps {
  isOpen: boolean;
  currentStatus: StatusType;
  userName?: string;
  onClose: () => void;
  onConfirm: (newStatus: StatusType) => Promise<void>;
}

export default function StatusChangeModal({
  isOpen,
  currentStatus,
  userName,
  onClose,
  onConfirm,
}: StatusChangeModalProps) {
  const [selectedStatus, setSelectedStatus] = useState<StatusType>(currentStatus);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedStatus(currentStatus);
      setError(null);
    }
  }, [isOpen, currentStatus]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await onConfirm(selectedStatus);
      onClose();
    } catch (err: any) {
      setError(err?.message || "Failed to update status");
    } finally {
      setLoading(false);
    }
  };

  const isDanger = selectedStatus === "DEACTIVATED" || selectedStatus === "CLOSED";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Update Status"
      description={userName ? `Changing account status for ${userName}` : undefined}
      maxWidth="sm"
      errorMessage={error}
      isLoading={loading}
      onSubmit={handleSubmit}
      showFooter={true}
      submitText={loading ? "Updating..." : "Update Status"}
      cancelText="Cancel"
      submitVariant={isDanger ? "danger" : "primary"}
    >
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-(--text-primary) mb-1.5">
            Select Status
          </label>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as StatusType)}
            className="w-full rounded-xl border border-(--border-color) bg-(--bg-app) p-2.5 text-xs font-medium text-(--text-primary) focus:border-(--btn-primary-bg) focus:outline-hidden cursor-pointer"
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="DEACTIVATED">DEACTIVATED</option>
            <option value="CLOSED">CLOSED</option>
          </select>

          {/* Informative Status Explanations */}
          <div className="mt-3 p-3 rounded-xl border border-(--border-color) text-[11px] leading-relaxed transition-all">
            {selectedStatus === "ACTIVE" && (
              <div className="text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-lg">
                <strong>Active:</strong>{" "}
                {currentStatus !== "ACTIVE"
                  ? "Re-activating will generate a fresh secure temporary password and email it directly to the user."
                  : "Account has full active access to club systems."}
              </div>
            )}
            {selectedStatus === "DEACTIVATED" && (
              <div className="text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-lg">
                <strong>Deactivated:</strong> Temporarily blocks login access and revokes active sessions. Committee posts remain linked. Can be re-activated anytime.
              </div>
            )}
            {selectedStatus === "CLOSED" && (
              <div className="text-rose-700 dark:text-rose-300 bg-(--text-important)/10 border border-(--text-important)/20 p-2.5 rounded-lg">
                <strong>Closed:</strong> Permanently closes account (e.g. graduated member). All active sessions are revoked immediately.
              </div>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
