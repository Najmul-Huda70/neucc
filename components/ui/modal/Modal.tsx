"use client";

import React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import Card from "@/components/ui/card/Card";
import Button from "@/components/ui/Button";
import { X, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl";
  padding?: "none" | "sm" | "md" | "lg";

  // Universal Form & Action Enhancements
  errorMessage?: string | null;
  isLoading?: boolean;
  onSubmit?: (e: React.FormEvent) => void;
  showFooter?: boolean;
  submitText?: string;
  cancelText?: string;
  isSubmitDisabled?: boolean;
  submitVariant?: "primary" | "danger";
}

export default function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = "md",
  padding = "md",
  errorMessage,
  isLoading = false,
  onSubmit,
  showFooter = false,
  submitText = "Save Changes",
  cancelText = "Cancel",
  isSubmitDisabled = false,
  submitVariant = "primary",
}: ModalProps) {
  const maxWidthClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
  };

  const handleOpenChange = (open: boolean) => {
    if (!open && !isLoading) {
      onClose();
    }
  };

  const modalBody = (
    <Card
      hoverEffect={false}
      padding={padding}
      shadow="none"
      className="shadow-2xl shadow-black/15 border border-(--border-color) ring-1 ring-black/5 flex flex-col max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3.5rem)] overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 pb-3 shrink-0">
        <div>
          {title ? (
            <DialogPrimitive.Title className="text-base sm:text-lg font-bold text-(--text-primary)">
              {title}
            </DialogPrimitive.Title>
          ) : (
            <DialogPrimitive.Title className="sr-only">Modal</DialogPrimitive.Title>
          )}
          {description ? (
            <DialogPrimitive.Description className="text-xs text-(--text-muted) mt-0.5">
              {description}
            </DialogPrimitive.Description>
          ) : (
            <DialogPrimitive.Description className="sr-only">
              Dialog modal details
            </DialogPrimitive.Description>
          )}
        </div>

        {/* Close Button */}
        <DialogPrimitive.Close
          disabled={isLoading}
          aria-label="Close modal"
          className="text-(--text-muted) hover:text-(--text-primary) transition-colors cursor-pointer disabled:opacity-50 p-1 rounded-sm focus:outline-none shrink-0"
        >
          <X size={18} />
        </DialogPrimitive.Close>
      </div>

      {/* 🚨 Universal In-Modal Error Alert */}
      {errorMessage && (
        <div className="mt-2 bg-(--danger-bg) border border-(--danger-border) text-(--danger-text) rounded-xl p-3 flex items-start gap-2.5 animate-shake shrink-0">
          <AlertCircle size={18} className="shrink-0 text-(--text-important) mt-0.5" />
          <div className="text-xs font-semibold leading-relaxed">
            {errorMessage}
          </div>
        </div>
      )}

      {/* Body Content */}
      <div className="text-sm text-(--text-primary) pt-2 px-1 overflow-y-auto flex-1 min-h-0">
        {children}
      </div>

      {/* Optional Built-in Footer (Buttons) */}
      {showFooter && (
        <div className="flex items-center justify-end gap-3 pt-3 mt-3 shrink-0 border-t border-(--border-color)/60">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-md"
          >
            {cancelText}
          </Button>

          <Button
            type={onSubmit ? "submit" : "button"}
            variant={submitVariant}
            size="sm"
            disabled={isSubmitDisabled || isLoading}
            isLoading={isLoading}
            className="rounded-md"
          >
            {submitText}
          </Button>
        </div>
      )}
    </Card>
  );

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={handleOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-(--overlay-bg) backdrop-blur-xs data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          className={cn(
            "fixed left-1/2 top-1/2 z-50 w-[calc(100%-1.5rem)] sm:w-[calc(100%-2rem)] max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3.5rem)] -translate-x-1/2 -translate-y-1/2 flex flex-col outline-none duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
            maxWidthClasses[maxWidth]
          )}
        >
          {onSubmit && showFooter ? (
            <form onSubmit={onSubmit} className="flex flex-col min-h-0 max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3.5rem)]">
              {modalBody}
            </form>
          ) : (
            modalBody
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
