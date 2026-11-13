"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Cropper, { Point, Area } from "react-easy-crop";
import toast from "react-hot-toast";
import {
  UploadCloud,
  X,
  Check,
  Save,
  Trash2,
  Crop as CropIcon,
  ImageIcon,
  ZoomIn,
  AlertTriangle,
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
import GalleryCard, { SourceGalleryImage } from "@/components/ui/card/GalleryCard";
import { getCroppedImg } from "@/lib/cropImage";

export type EventOption = {
  eventId: string;
  title: string;
};

interface GalleryFormProps {
  initialData?: SourceGalleryImage | null;
  events: EventOption[];
}

export default function GalleryForm({ initialData, events = [] }: GalleryFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialData);

  // Form States
  const [caption, setCaption] = useState(initialData?.caption || "");
  const [location, setLocation] = useState(initialData?.location || "");
  const [date, setDate] = useState(
    initialData?.date
      ? new Date(initialData.date).toISOString().split("T")[0]
      : ""
  );
  const [isHero, setIsHero] = useState(initialData?.isHero ?? false);
  const [isPublic, setIsPublic] = useState(initialData?.isPublic ?? true);
  const [selectedEventId, setSelectedEventId] = useState(
    initialData?.eventId || "NONE"
  );

  const [submitting, setSubmitting] = useState(false);

  // Image & Cropping States
  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(
    initialData?.imageUrl || null
  );
  const [rawImageSrc, setRawImageSrc] = useState<string | null>(null);
  const [croppedImageFile, setCroppedImageFile] = useState<File | null>(null);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  // Delete State (for Edit mode)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Aspect ratio: Hero (2.25/1), Regular (4/3)
  const aspect = isHero ? 2.25 : 4 / 3;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file (JPG, PNG, WebP)");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image file size must be less than 10MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setRawImageSrc(reader.result as string);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCropModalOpen(true);
    };
    reader.readAsDataURL(file);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleCropComplete = (_croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  };

  const handleApplyCrop = async () => {
    if (!rawImageSrc || !croppedAreaPixels) return;

    try {
      const croppedFile = await getCroppedImg(
        rawImageSrc,
        croppedAreaPixels,
        undefined,
        undefined,
        "gallery-cropped.jpg"
      );

      const previewUrl = URL.createObjectURL(croppedFile);
      setCroppedImageFile(croppedFile);
      setCurrentImageUrl(previewUrl);
      setCropModalOpen(false);
      toast.success("Image cropped successfully!");
    } catch (e) {
      console.error("Error cropping image:", e);
      toast.error("Failed to crop image");
    }
  };

  const handleTriggerCropAgain = () => {
    if (rawImageSrc) {
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCropModalOpen(true);
    } else if (currentImageUrl) {
      setRawImageSrc(currentImageUrl);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCropModalOpen(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentImageUrl && !croppedImageFile) {
      toast.error("Please select an image to upload");
      return;
    }

    setSubmitting(true);

    try {
      let finalImageUrl = currentImageUrl;

      // If a new image was cropped or selected, upload to /api/uploads first
      if (croppedImageFile) {
        const uploadData = new FormData();
        uploadData.append("file", croppedImageFile);

        const uploadRes = await fetch("/api/uploads", {
          method: "POST",
          body: uploadData,
        });

        const uploadJson = await uploadRes.json();
        if (!uploadRes.ok || !uploadJson.success) {
          throw new Error(uploadJson.message || "Failed to upload image file");
        }

        finalImageUrl = uploadJson.data.url;
      }

      if (!finalImageUrl) {
        throw new Error("Missing final image URL");
      }

      const payload = {
        imageUrl: finalImageUrl,
        caption: caption.trim() || null,
        location: location.trim() || null,
        date: date ? new Date(date).toISOString() : null,
        isHero,
        isPublic,
        eventId: selectedEventId === "NONE" ? null : selectedEventId,
      };

      if (isEditing && initialData) {
        const res = await fetch(`/api/gallery/${initialData.galleryId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || "Failed to update gallery image");
        }

        toast.success("Gallery image updated successfully!");
      } else {
        const res = await fetch("/api/gallery", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || "Failed to add image to gallery");
        }

        toast.success("Gallery image uploaded successfully!");
      }

      router.push("/dashboard/gallery");
      router.refresh();
    } catch (err: any) {
      console.error("Gallery save error:", err);
      toast.error(err.message || "An error occurred while saving image");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!initialData) return;
    setDeleting(true);

    try {
      const res = await fetch(`/api/gallery/${initialData.galleryId}`, {
        method: "DELETE",
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to delete gallery image");
      }

      toast.success("Image deleted successfully!");
      setDeleteModalOpen(false);
      router.push("/dashboard/gallery");
      router.refresh();
    } catch (err: any) {
      console.error("Delete error:", err);
      toast.error(err.message || "Failed to delete gallery image");
    } finally {
      setDeleting(false);
    }
  };

  const selectedEventObj = events.find((ev) => ev.eventId === selectedEventId);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title={isEditing ? "Edit Gallery Image" : "Upload Gallery Image"}
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Gallery", href: "/dashboard/gallery" },
          { label: isEditing ? "Edit Image" : "Upload Image" },
        ]}
        action={
          isEditing ? (
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => setDeleteModalOpen(true)}
              className="flex items-center gap-1.5"
            >
              <Trash2 size={14} />
              <span>Delete Image</span>
            </Button>
          ) : null
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form Controls */}
        <div className="lg:col-span-7 bg-(--card-bg) border border-(--border-color) rounded-2xl p-6 sm:p-7 shadow-xs">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Image Upload Area */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-(--text-secondary) mb-2">
                Photo Asset <span className="text-rose-500">*</span>
              </label>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />

              {currentImageUrl ? (
                <div className="relative rounded-xl border border-(--border-color) overflow-hidden bg-(--bg-subtle) group">
                  <div
                    className={`relative w-full ${
                      isHero ? "aspect-[2.25/1]" : "aspect-[4/3]"
                    } overflow-hidden`}
                  >
                    <Image
                      src={currentImageUrl}
                      alt="Gallery Preview"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>

                  {/* Hover Overlay with Action Buttons */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-xs">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-white text-slate-900 hover:bg-slate-100 transition cursor-pointer shadow-xs"
                    >
                      <UploadCloud size={14} /> Change Photo
                    </button>
                    <button
                      type="button"
                      onClick={handleTriggerCropAgain}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-(--stat-card-bg) border border-(--border-color) text-(--text-primary) hover:bg-(--card-hover) transition cursor-pointer shadow-xs"
                    >
                      <CropIcon size={14} /> Adjust Crop
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-(--border-color) hover:border-(--btn-primary-bg) rounded-xl cursor-pointer bg-(--bg-subtle) hover:bg-(--card-hover) transition group text-center"
                >
                  <div className="p-3.5 rounded-full bg-(--stat-card-bg) text-(--text-secondary) group-hover:scale-110 transition-transform mb-3 shadow-xs">
                    <ImageIcon size={26} />
                  </div>
                  <p className="text-sm font-semibold text-(--text-primary)">
                    Click or drag photo here to upload
                  </p>
                  <p className="text-xs text-(--text-muted) mt-1">
                    PNG, JPG, or WebP up to 10MB. Ratio will be formatted for{" "}
                    {isHero ? "Hero Slider (2.25:1)" : "Standard Gallery (4:3)"}.
                  </p>
                </div>
              )}
            </div>

            {/* Caption Input */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-(--text-secondary) mb-2">
                Caption / Title
              </label>
              <Input
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="e.g. Annual Programming Contest Prize Giving Ceremony"
                className="w-full"
              />
              <p className="text-[11px] text-(--text-muted) mt-1">
                A brief description of this photo for gallery captions.
              </p>
            </div>

            {/* Event Association */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-(--text-secondary) mb-2">
                Associated Event
              </label>
              <Select
                value={selectedEventId}
                onValueChange={(val) => setSelectedEventId(val)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select associated event (optional)" />
                </SelectTrigger>
                <SelectContent className="max-h-60 overflow-y-auto">
                  <SelectItem value="NONE">
                    None (General Club Photo)
                  </SelectItem>
                  {events.map((ev) => (
                    <SelectItem key={ev.eventId} value={ev.eventId}>
                      {ev.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[11px] text-(--text-muted) mt-1">
                Linking to an event groups this photo under event highlights.
              </p>
            </div>

            {/* Location & Date (2 columns) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-(--text-secondary) mb-2">
                  Location
                </label>
                <Input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. NEU Main Auditorium"
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-(--text-secondary) mb-2">
                  Date
                </label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full"
                />
              </div>
            </div>

            {/* Feature Options: Hero Slider & Public Visibility */}
            <div className="space-y-3 pt-2 border-t border-(--border-color)">
              <label className="block text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                Display Settings
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Hero Switch */}
                <label className="flex items-start gap-3 p-3.5 rounded-xl border border-(--border-color) bg-(--card-bg) hover:bg-(--card-hover) cursor-pointer transition select-none">
                  <input
                    type="checkbox"
                    checked={isHero}
                    onChange={(e) => setIsHero(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-(--border-color) text-(--btn-primary-bg) focus:ring-(--btn-primary-bg)"
                  />
                  <div>
                    <span className="block text-xs font-semibold text-(--text-primary)">
                      Hero Slider Banner
                    </span>
                    <span className="block text-[11px] text-(--text-muted) mt-0.5">
                      Show in homepage banner slider (2.25:1 aspect ratio).
                    </span>
                  </div>
                </label>

                {/* Public Switch */}
                <label className="flex items-start gap-3 p-3.5 rounded-xl border border-(--border-color) bg-(--card-bg) hover:bg-(--card-hover) cursor-pointer transition select-none">
                  <input
                    type="checkbox"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-(--border-color) text-(--btn-primary-bg) focus:ring-(--btn-primary-bg)"
                  />
                  <div>
                    <span className="block text-xs font-semibold text-(--text-primary)">
                      Public Visibility
                    </span>
                    <span className="block text-[11px] text-(--text-muted) mt-0.5">
                      Photo is publicly visible to everyone on the website.
                    </span>
                  </div>
                </label>
              </div>
            </div>

            {/* Submit Actions */}
            <div className="pt-4 border-t border-(--border-color) flex items-center justify-end gap-3">
              <Button
                type="submit"
                variant="primary"
                disabled={submitting}
                className="flex items-center gap-2 px-6"
              >
                {submitting ? (
                  <>
                    <Spinner size="sm" />
                    <span>Saving Photo...</span>
                  </>
                ) : (
                  <>
                    <Save size={15} />
                    <span>{isEditing ? "Update Image" : "Upload Image"}</span>
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>

        {/* Right Column: Live Interactive Card Preview */}
        <div className="lg:col-span-5 sticky top-6 space-y-4">
          <div className="bg-(--card-bg) border border-(--border-color) rounded-2xl p-5 shadow-xs space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-(--text-secondary)">
                Live Preview
              </h3>
              <p className="text-[11px] text-(--text-muted) mt-0.5">
                Exact appearance in public & dashboard galleries
              </p>
            </div>

            {/* Render Reusable GalleryCard */}
            <div className="max-w-sm mx-auto">
              <GalleryCard
                image={{
                  galleryId: initialData?.galleryId || "preview",
                  imageUrl: currentImageUrl || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80",
                  caption: caption.trim() || null,
                  location: location.trim() || null,
                  date: date || null,
                  isHero,
                  isPublic,
                  eventId: selectedEventId === "NONE" ? null : selectedEventId,
                  event: selectedEventObj
                    ? { title: selectedEventObj.title }
                    : null,
                }}
                aspectRatio={isHero ? "2.25/1" : "4/3"}
                showActions={true}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Image Crop Modal */}
      {cropModalOpen && rawImageSrc && (
        <Modal
          isOpen={cropModalOpen}
          onClose={() => setCropModalOpen(false)}
          title={`Crop Photo (${isHero ? "Hero 2.25:1" : "Standard 4:3"})`}
          maxWidth="lg"
        >
          <div className="space-y-5">
            <div className="relative w-full h-[360px] sm:h-[420px] bg-black/90 rounded-xl overflow-hidden">
              <Cropper
                image={rawImageSrc}
                crop={crop}
                zoom={zoom}
                aspect={aspect}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={handleCropComplete}
              />
            </div>

            {/* Zoom Slider */}
            <div className="flex items-center gap-3 px-2">
              <ZoomIn size={16} className="text-(--text-muted) shrink-0" />
              <input
                type="range"
                value={zoom}
                min={1}
                max={3}
                step={0.05}
                aria-label="Zoom"
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full h-1.5 bg-(--stat-card-bg) rounded-lg appearance-none cursor-pointer accent-(--btn-primary-bg)"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2 border-t border-(--border-color)">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setCropModalOpen(false)}
              >
                <X size={14} className="mr-1" /> Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleApplyCrop}>
                <Check size={14} className="mr-1" /> Apply Crop
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation Modal (Modern UI) */}
      {deleteModalOpen && initialData && (
        <Modal
          isOpen={deleteModalOpen}
          onClose={() => !deleting && setDeleteModalOpen(false)}
          title="Delete Gallery Image"
          maxWidth="sm"
        >
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-(--text-primary)">
              <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <p className="font-semibold text-rose-500">
                  Permanent Action
                </p>
                <p className="text-(--text-muted) leading-relaxed">
                  Are you sure you want to permanently delete this photo from the gallery? This action cannot be reversed.
                </p>
              </div>
            </div>

            {/* Thumbnail Preview */}
            <div className="relative aspect-[4/3] w-full rounded-lg overflow-hidden border border-(--border-color) bg-black/10">
              <Image
                src={initialData.imageUrl}
                alt="Thumbnail"
                fill
                unoptimized
                className="object-cover"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-(--border-color)">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={deleting}
                onClick={() => setDeleteModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="danger"
                size="sm"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="flex items-center gap-1.5"
              >
                {deleting ? (
                  <>
                    <Spinner size="sm" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 size={14} />
                    <span>Delete Image</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
