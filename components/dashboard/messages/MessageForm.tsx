"use client";

import React, { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import Cropper from "react-easy-crop";
import toast from "react-hot-toast";
import {
  UploadCloud,
  X,
  Check,
  Save,
  MessageSquare,
  AlertCircle,
  Crop as CropIcon,
  User,
  Trash2,
} from "lucide-react";
import {
  Button,
  Input,
  Modal,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Spinner,
} from "@/components/ui";
import PageHeader from "@/components/dashboard/PageHeader";
import MessageCard, { MessageItem } from "@/components/ui/card/MessageCard";
import { getCroppedImg } from "@/lib/cropImage";

interface MessageFormProps {
  initialData?: {
    messageId: string;
    role: "CHAIRMAN" | "ADVISOR";
    name: string;
    designation: string;
    photoUrl: string | null;
    displayOrder: number;
    message: string;
    createdAt?: string | Date;
  } | null;
  hasChairman?: boolean;
}

export default function MessageForm({
  initialData,
  hasChairman = false,
}: MessageFormProps) {
  const router = useRouter();
  const isEditing = !!initialData;

  // Form State
  const [formData, setFormData] = useState({
    role: initialData?.role || (hasChairman ? "ADVISOR" : "CHAIRMAN"),
    name: initialData?.name || "",
    designation: initialData?.designation || "",
    displayOrder: initialData?.displayOrder ?? 0,
    message: initialData?.message || "",
  });

  const [submitting, setSubmitting] = useState(false);

  // Image & Cropping States
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(
    initialData?.photoUrl || null
  );
  const [rawImageSrc, setRawImageSrc] = useState<string | null>(null);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);

  // Delete State (Active during Edit mode)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmInputName, setConfirmInputName] = useState("");

  const handleConfirmDelete = async () => {
    if (!initialData || confirmInputName !== initialData.name) return;
    setDeleting(true);

    try {
      const res = await fetch(`/api/messages?messageId=${initialData.messageId}`, {
        method: "DELETE",
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to delete message");

      toast.success("Message deleted successfully!");
      setDeleteModalOpen(false);
      router.push("/dashboard/messages");
      router.refresh();
    } catch (err: any) {
      console.error("Delete error:", err);
      toast.error(err.message || "Failed to delete message");
    } finally {
      setDeleting(false);
    }
  };

  const handleFileChange = (file: File | null) => {
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please upload an image file (JPG, PNG, WebP)");
        return;
      }
      const reader = new FileReader();
      reader.addEventListener("load", () => {
        setRawImageSrc(reader.result as string);
        setCropModalOpen(true);
      });
      reader.readAsDataURL(file);
    }
  };

  const onCropComplete = useCallback((_: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleApplyCrop = async () => {
    if (!rawImageSrc || !croppedAreaPixels) return;
    try {
      const croppedFile = await getCroppedImg(
        rawImageSrc,
        croppedAreaPixels,
        400,
        400,
        "message-portrait.jpg"
      );
      setImageFile(croppedFile);
      setImagePreview(URL.createObjectURL(croppedFile));
      setCropModalOpen(false);
      toast.success("Portrait photo cropped successfully!");
    } catch (e) {
      console.error(e);
      toast.error("Failed to crop image");
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setRawImageSrc(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Leader's full name is required");
      return;
    }
    if (!formData.designation.trim()) {
      toast.error("Official designation is required");
      return;
    }
    if (!formData.message.trim()) {
      toast.error("Message content is required");
      return;
    }

    setSubmitting(true);

    try {
      const data = new FormData();
      data.append("role", formData.role);
      data.append("name", formData.name.trim());
      data.append("designation", formData.designation.trim());
      data.append("displayOrder", formData.displayOrder.toString());
      data.append("message", formData.message.trim());

      if (imageFile) {
        data.append("image", imageFile);
      }

      if (isEditing) {
        data.append("messageId", initialData.messageId);
        const res = await fetch("/api/messages", {
          method: "PATCH",
          body: data,
        });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || "Failed to update message");

        toast.success("Message updated successfully!");
      } else {
        const res = await fetch("/api/messages", {
          method: "POST",
          body: data,
        });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || "Failed to create message");

        toast.success("Message created successfully!");
      }

      router.push("/dashboard/messages");
      router.refresh();
    } catch (err: any) {
      console.error("Submit message error:", err);
      toast.error(err.message || "An error occurred while saving");
    } finally {
      setSubmitting(false);
    }
  };

  // Preview data object
  const previewItem: MessageItem = {
    messageId: initialData?.messageId || "preview-id",
    role: formData.role,
    name: formData.name || "Leader's Full Name",
    designation: formData.designation || "Departmental Designation / Role",
    photoUrl: imagePreview,
    displayOrder: formData.displayOrder,
    message:
      formData.message ||
      "Write your official remarks or inspirational message here. This will be previewed in real-time.",
    createdAt: initialData?.createdAt || new Date(),
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Page Header */}
      <PageHeader
        title={isEditing ? "Edit Leadership Message" : "Create Leadership Message"}
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Messages", href: "/dashboard/messages" },
          { label: isEditing ? "Edit" : "Create" },
        ]}
        action={
          isEditing ? (
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => {
                setConfirmInputName("");
                setDeleteModalOpen(true);
              }}
              className="bg-(--text-important) hover:bg-rose-700 text-white shadow-2xs"
            >
              <Trash2 className="mr-1.5 h-4 w-4" />
              Delete Message
            </Button>
          ) : undefined
        }
      />

      {/* Main Form Layout (2 Columns: Form Fields on Left, Live Preview on Right) */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form Fields (7 cols) */}
        <div className="lg:col-span-7 bg-(--card-bg) border border-(--border-color) rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="border-b border-(--border-color) pb-4">
            <h2 className="text-lg font-bold text-(--text-primary)">
              {isEditing ? "Message Details" : "New Message Details"}
            </h2>
            <p className="text-xs text-(--text-muted) mt-1">
              Provide the leader's identity, role category, and their official remarks.
            </p>
          </div>

          {/* Role Selection */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-(--text-muted)">
              Role / Position Category <span className="text-rose-500">*</span>
            </label>
            <Select
              value={formData.role}
              onValueChange={(val: "CHAIRMAN" | "ADVISOR") =>
                setFormData({ ...formData, role: val })
              }
            >
              <SelectTrigger className="w-full bg-(--input-bg) border-(--border-color)">
                <SelectValue placeholder="Select position" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  value="CHAIRMAN"
                  disabled={hasChairman && (!isEditing || initialData?.role !== "CHAIRMAN")}
                >
                  Chairperson (Single Primary Message)
                </SelectItem>
                <SelectItem value="ADVISOR">
                  Faculty Advisor (Multiple Messages)
                </SelectItem>
              </SelectContent>
            </Select>
            {hasChairman && (!isEditing || initialData?.role !== "CHAIRMAN") && (
              <p className="text-[11px] text-amber-600 flex items-center gap-1">
                <AlertCircle size={12} />
                A Chairperson message already exists. You can add Faculty Advisor messages.
              </p>
            )}
          </div>

          {/* Leader's Full Name */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-(--text-muted)">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <Input
              type="text"
              placeholder="e.g., Dr. Md. Ashraful Islam"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="bg-(--input-bg) border-(--border-color)"
              required
            />
          </div>

          {/* Official Designation */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-(--text-muted)">
              Designation / Title <span className="text-rose-500">*</span>
            </label>
            <Input
              type="text"
              placeholder="e.g., Professor & Chairperson, Dept. of CSE"
              value={formData.designation}
              onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
              className="bg-(--input-bg) border-(--border-color)"
              required
            />
          </div>

          {/* Display Order */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-(--text-muted)">
              Display Order Priority
            </label>
            <Input
              type="number"
              min="0"
              placeholder="0, 1, 2..."
              value={formData.displayOrder}
              onChange={(e) =>
                setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 0 })
              }
              className="bg-(--input-bg) border-(--border-color)"
            />
            <p className="text-[11px] text-(--text-muted)">
              Lower numbers appear first on the public website (e.g., 0, 1, 2).
            </p>
          </div>

          {/* Photo Upload & Crop */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-(--text-muted)">
              Profile Picture (Square 1:1)
            </label>

            {imagePreview ? (
              <div className="flex items-center gap-4 p-4 rounded-xl border border-(--border-color) bg-(--stat-card-bg)">
                <div className="relative h-16 w-16 shrink-0 rounded-full overflow-hidden border-2 border-(--border-color) bg-(--card-bg)">
                  <Image
                    src={imagePreview}
                    alt="Preview"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-(--text-primary) truncate">
                    {imageFile ? imageFile.name : "Current Photo"}
                  </p>
                  <p className="text-[11px] text-(--text-muted)">
                    Square portrait ready for display
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center justify-center p-2 rounded-lg bg-(--card-bg) border border-(--border-color) text-(--text-primary) hover:bg-(--card-hover) transition shadow-2xs text-xs">
                    <CropIcon size={14} className="mr-1" />
                    Change
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="p-2 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition shadow-2xs"
                    title="Remove Photo"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-(--border-color) hover:border-(--btn-primary-bg) rounded-xl p-6 text-center cursor-pointer bg-(--stat-card-bg)/50 hover:bg-(--stat-card-bg) transition duration-200">
                <UploadCloud className="h-9 w-9 text-(--text-muted) mb-2" />
                <span className="text-xs font-semibold text-(--text-primary)">
                  Click to upload portrait photo
                </span>
                <span className="text-[11px] text-(--text-muted) mt-0.5">
                  PNG, JPG, or WebP (Will open 1:1 Square Cropper)
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                />
              </label>
            )}
          </div>

          {/* Message Content */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-(--text-muted)">
              Official Message Remarks <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={6}
              placeholder="Write the message or remarks here..."
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="w-full rounded-lg border border-(--border-color) bg-(--input-bg) p-3 text-sm text-(--text-primary) focus:outline-none focus:ring-1 focus:ring-(--btn-primary-bg) transition"
              required
            />
          </div>

          {/* Submit & Cancel Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-(--border-color)">
            <Button variant="outline" type="button" asChild disabled={submitting}>
              <Link href="/dashboard/messages">Cancel</Link>
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="bg-(--btn-primary-bg) hover:bg-(--btn-primary-hover) text-(--btn-primary-text)"
            >
              {submitting ? (
                <>
                  <Spinner className="mr-2 h-4 w-4" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  {isEditing ? "Update Message" : "Publish Message"}
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Right Column: Real-time Live Preview Card (5 cols) */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-20">
          <div className="flex items-center justify-between pb-1">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-(--text-muted) flex items-center gap-1.5">
              <MessageSquare size={13} className="text-(--text-secondary)" />
              Real-time Card Preview
            </h3>
            <span className="text-[11px] text-(--text-muted) bg-(--stat-card-bg) px-2 py-0.5 rounded-full border border-(--border-color)">
              {formData.role === "CHAIRMAN" ? "Chairperson" : "Advisor"}
            </span>
          </div>

          {/* Reusable MessageCard in Preview Mode */}
          <div className="w-full">
            <MessageCard item={previewItem} showActions={false} />
          </div>

          <div className="rounded-xl border border-(--border-color) bg-(--stat-card-bg) p-4 text-[11px] text-(--text-muted) space-y-1.5">
            <p className="font-semibold text-(--text-primary)">Preview Note:</p>
            <p>
              This live preview shows exactly how the quotation card will look on both the public website and the leadership message grid.
            </p>
          </div>
        </div>
      </form>

      {/* Interactive Cropper Modal */}
      {cropModalOpen && rawImageSrc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-lg bg-(--card-bg) border border-(--border-color) rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-(--border-color) flex items-center justify-between bg-(--card-bg)">
              <div>
                <h3 className="text-sm font-bold text-(--text-primary)">
                  Crop Portrait Photo
                </h3>
                <p className="text-[11px] text-(--text-muted)">
                  Pinch or drag to position in the square 1:1 frame
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCropModalOpen(false)}
                className="p-1 rounded-md text-(--text-muted) hover:text-(--text-primary) hover:bg-(--surface-hover)"
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative w-full h-80 bg-neutral-900">
              <Cropper
                image={rawImageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={true}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </div>

            <div className="p-4 bg-(--card-bg) border-t border-(--border-color) flex items-center justify-between gap-4">
              <div className="flex-1 flex items-center gap-2">
                <span className="text-[11px] text-(--text-muted) font-mono">Zoom</span>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.1}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full h-1 bg-(--border-color) rounded-lg appearance-none cursor-pointer"
                />
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCropModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleApplyCrop}
                  className="bg-(--btn-primary-bg) hover:bg-(--btn-primary-hover) text-(--btn-primary-text)"
                >
                  <Check size={14} className="mr-1" />
                  Crop & Use
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Delete Confirmation Modal (Active in Edit Mode) */}
      {isEditing && deleteModalOpen && initialData && (
        <Modal
          isOpen={deleteModalOpen}
          onClose={() => !deleting && setDeleteModalOpen(false)}
          title="Delete Leadership Message"
          maxWidth="sm"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-rose-500/10 text-(--text-important) text-xs">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>
                This action is permanent and cannot be undone. The message will be removed from both public and internal views.
              </span>
            </div>

            <p className="text-xs text-(--text-muted)">
              To confirm deletion, please type the full name of the leader:
              <strong className="block text-(--text-primary) font-semibold mt-1">
                {initialData.name}
              </strong>
            </p>

            <Input
              type="text"
              value={confirmInputName}
              onChange={(e) => setConfirmInputName(e.target.value)}
              placeholder="Type leader's full name to confirm"
              className="bg-(--input-bg) border-(--border-color)"
              disabled={deleting}
            />

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeleteModalOpen(false)}
                disabled={deleting}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={handleConfirmDelete}
                disabled={confirmInputName !== initialData.name || deleting}
                className="bg-(--text-important) hover:bg-rose-700 text-white"
              >
                {deleting ? (
                  <>
                    <Spinner className="mr-1.5 h-3.5 w-3.5" />
                    Deleting...
                  </>
                ) : (
                  "Delete Permanently"
                )}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
