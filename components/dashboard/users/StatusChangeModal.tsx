"use client";
import {
  Modal,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";

import { useEffect, useState } from "react";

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

  const isSameStatus = selectedStatus === currentStatus;
  const isSubmitDisabled = isSameStatus || loading;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSameStatus) return;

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
      isSubmitDisabled={isSubmitDisabled}
    >
      <div className="space-y-3.5">
        <div>
          <label className="block text-xs font-semibold text-(--text-primary) mb-1.5">
            Select Status
          </label>
          <Select
            value={selectedStatus}
            onValueChange={(val) => {
              setSelectedStatus(val as StatusType);
              setError(null);
            }}
          >
            <SelectTrigger className="w-full bg-(--bg-app)">
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ACTIVE" disabled={currentStatus === "ACTIVE"}>
                ACTIVE {currentStatus === "ACTIVE" ? "(Current Status)" : ""}
              </SelectItem>
              <SelectItem value="DEACTIVATED" disabled={currentStatus === "DEACTIVATED"}>
                DEACTIVATED {currentStatus === "DEACTIVATED" ? "(Current Status)" : ""}
              </SelectItem>
              <SelectItem value="CLOSED" disabled={currentStatus === "CLOSED"}>
                CLOSED {currentStatus === "CLOSED" ? "(Current Status)" : ""}
              </SelectItem>
            </SelectContent>
          </Select>

          {/* High-Contrast Single Border Status Explanation (No Double Border, rounded-md) */}
          {selectedStatus === "ACTIVE" && (
            <div className="mt-3 rounded-md border border-emerald-500/25 bg-emerald-50/70 p-3 text-xs leading-relaxed text-emerald-950 font-normal">
              <strong className="text-emerald-800 font-bold">Active:</strong>{" "}
              {currentStatus !== "ACTIVE"
                ? "Re-activating will restore full account access and allow the user to sign in."
                : "Account has full active access to club systems."}
            </div>
          )}

          {selectedStatus === "DEACTIVATED" && (
            <div className="mt-3 rounded-md border border-amber-500/25 bg-amber-50/70 p-3 text-xs leading-relaxed text-amber-950 font-normal">
              <strong className="text-amber-800 font-bold">Deactivated:</strong>{" "}
              Temporarily blocks login access and revokes active sessions. Committee posts remain linked. Can be re-activated anytime.
            </div>
          )}

          {selectedStatus === "CLOSED" && (
            <div className="mt-3 rounded-md border border-rose-500/25 bg-rose-50/70 p-3 text-xs leading-relaxed text-rose-950 font-normal">
              <strong className="text-rose-800 font-bold">Closed:</strong>{" "}
              Permanently closes account (e.g. graduated member). All active sessions are revoked immediately.
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
