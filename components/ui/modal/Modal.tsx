"use client";

import React, { useEffect } from "react";
import Card from "@/components/ui/card/Card";
import Button from "@/components/ui/Button";
import { X, AlertCircle } from "lucide-react";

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
  // ESC Key & Background Scroll Lock
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoading) onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, isLoading]);

  if (!isOpen) return null;

  const maxWidthClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
  };

  const modalContent = (
    <Card
      hoverEffect={false}
      padding={padding}
      shadow="none"
      className="shadow-2xl shadow-black/15 border border-(--border-color) ring-1 ring-black/5"
    >
      
      {/* Header */}
      <div className="flex items-start justify-between gap-4 pb-3">
        <div>
          {title && (
            <h3 className="text-base sm:text-lg font-bold text-(--text-primary)">
              {title}
            </h3>
          )}
          {description && (
            <p className="text-xs text-(--text-muted) mt-0.5">
              {description}
            </p>
          )}
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          disabled={isLoading}
          aria-label="Close modal"
          className="text-(--text-muted) hover:text-(--text-primary) transition-colors cursor-pointer disabled:opacity-50"
        >
          <X size={18} />
        </button>
      </div>

      {/* 🚨 Universal In-Modal Error Alert */}
      {errorMessage && (
        <div className="mt-3 bg-(--danger-bg) border border-(--danger-border) text-(--danger-text) rounded-xl p-3 flex items-start gap-2.5 animate-shake">
          <AlertCircle size={18} className="shrink-0 text-(--text-important) mt-0.5" />
          <div className="text-xs font-semibold leading-relaxed">
            {errorMessage}
          </div>
        </div>
      )}

      {/* Body Content */}
      <div className="text-sm text-(--text-primary) pt-3 overflow-y-auto max-h-[calc(100vh-11rem)]">
        {children}
      </div>

      {/* Optional Built-in Footer (Buttons) */}
      {showFooter && (
        <div className="flex items-center justify-end gap-3 pt-3 mt-3">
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop Overlay */}
      <div
        className="fixed inset-0 bg-(--overlay-bg) transition-opacity"
        onClick={!isLoading ? onClose : undefined}
      />

      {/* Modal Container */}
      <div className={`relative w-full ${maxWidthClasses[maxWidth]} z-10`}>
        {onSubmit && showFooter ? (
          <form onSubmit={onSubmit}>{modalContent}</form>
        ) : (
          modalContent
        )}
      </div>
    </div>
  );
}
