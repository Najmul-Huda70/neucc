"use client";

import React, { useState } from "react";
import Modal from "@/components/ui/modal/Modal";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { AlertTriangle, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

interface BulkDeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedUserIds: string[];
  onSuccess?: () => void;
}

export default function BulkDeleteConfirmationModal({
  isOpen,
  onClose,
  selectedUserIds,
  onSuccess,
}: BulkDeleteConfirmationModalProps) {
  const [typedConfirm, setTypedConfirm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const count = selectedUserIds.length;
  const isMatch = typedConfirm.trim().toUpperCase() === "DELETE";

  const handleModalClose = () => {
    if (isLoading) return;
    setTypedConfirm("");
    setErrorMessage(null);
    onClose();
  };

  const handleDeleteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isMatch) return;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/users/bulk/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userIds: selectedUserIds }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to delete selected users.");
      }

      toast.success(data.message || `Successfully deleted ${count} user(s).`);
      handleModalClose();
      onSuccess?.();
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "An unexpected error occurred.";
      setErrorMessage(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleModalClose}
      title={`Delete ${count} Selected User${count > 1 ? "s" : ""}`}
      description="Permanent bulk removal of user accounts."
      maxWidth="sm"
      isLoading={isLoading}
      errorMessage={errorMessage}
    >
      <form onSubmit={handleDeleteSubmit} className="space-y-4 pt-1">
        {/* Warning Box */}
        <div className="bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 rounded-lg p-3.5 flex items-start gap-3">
          <AlertTriangle size={18} className="shrink-0 text-rose-500 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-bold text-rose-700 dark:text-rose-300">
              This action cannot be undone!
            </p>
            <p className="leading-relaxed">
              This will permanently delete{" "}
              <strong className="underline font-bold">
                {count} selected user{count > 1 ? "s" : ""}
              </strong>
              , along with their active login sessions and any committee post
              assignments.
            </p>
          </div>
        </div>

        {/* Confirmation Input Field */}
        <div className="space-y-2 pt-1 px-0.5">
          <label className="text-xs text-(--text-muted) block leading-normal">
            To confirm bulk deletion, type{" "}
            <span className="font-bold text-(--text-primary) select-all font-mono">
              &quot;DELETE&quot;
            </span>{" "}
            below:
          </label>
          <Input
            type="text"
            value={typedConfirm}
            onChange={(e) => {
              setTypedConfirm(e.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            placeholder="DELETE"
            disabled={isLoading}
            className="h-10 text-xs font-mono font-medium focus-visible:ring-rose-500/30 focus-visible:border-rose-500"
            autoFocus
          />
        </div>

        <Separator className="my-3" />

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleModalClose}
            disabled={isLoading}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            variant="danger"
            size="sm"
            disabled={!isMatch || isLoading}
            isLoading={isLoading}
            className="cursor-pointer"
          >
            <Trash2 size={14} className="mr-1.5" />
            Delete {count} User{count > 1 ? "s" : ""}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
