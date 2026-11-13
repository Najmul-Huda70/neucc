"use client";

import React, { useState } from "react";
import Modal from "@/components/ui/modal/Modal";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { AlertTriangle } from "lucide-react";
import toast from "react-hot-toast";

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  itemTitle: string;
  itemType?: string;
  apiEndpoint: string;
  warningMessage?: string;
  onSuccess?: () => void;
}

export default function DeleteConfirmationModal({
  isOpen,
  onClose,
  itemTitle,
  itemType = "Item",
  apiEndpoint,
  warningMessage,
  onSuccess,
}: DeleteConfirmationModalProps) {
  const [typedTitle, setTypedTitle] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isMatch = typedTitle.trim() === itemTitle.trim();

  const handleModalClose = () => {
    if (isLoading) return;
    setTypedTitle("");
    setErrorMessage(null);
    onClose();
  };

  const handleDeleteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isMatch) return;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch(apiEndpoint, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || data.error || `Failed to delete ${itemType.toLowerCase()}`
        );
      }

      toast.success(`${itemType} "${itemTitle}" permanently deleted!`);
      if (onSuccess) onSuccess();
      handleModalClose();
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleModalClose}
      title={`Delete ${itemType}`}
      maxWidth="md"
      showFooter={false}
    >
      <form onSubmit={handleDeleteSubmit} className="space-y-4">
        {/* Error Alert inside Modal */}
        {errorMessage && (
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-medium">
            {errorMessage}
          </div>
        )}

        {/* Warning Box */}
        <div className="bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 rounded-lg p-3.5 flex items-start gap-3">
          <AlertTriangle size={18} className="shrink-0 text-rose-500 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-bold text-rose-700 dark:text-rose-300">
              This action cannot be undone!
            </p>
            <p className="leading-relaxed">
              This will permanently delete the {itemType.toLowerCase()}{" "}
              <span className="font-bold underline">{itemTitle}</span>.
              {warningMessage && ` ${warningMessage}`}
            </p>
          </div>
        </div>

        {/* Input Field with full border visibility */}
        <div className="space-y-2 pt-1 px-0.5">
          <label className="text-xs text-(--text-muted) block leading-normal">
            To confirm, type{" "}
            <span className="font-bold text-(--text-primary) select-all font-mono">
              &quot;{itemTitle}&quot;
            </span>{" "}
            in the box below:
          </label>
          <Input
            type="text"
            value={typedTitle}
            onChange={(e) => {
              setTypedTitle(e.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            placeholder={itemTitle}
            disabled={isLoading}
            className="h-10 text-xs font-mono font-medium focus-visible:ring-rose-500/30 focus-visible:border-rose-500"
            autoFocus
          />
        </div>

        <Separator className="my-4" />

        {/* Action Buttons using UI Library */}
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
            Delete {itemType}
          </Button>
        </div>
      </form>
    </Modal>
  );
}