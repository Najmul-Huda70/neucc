"use client";

import {
  Button,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Modal,
  Spinner,
} from "@/components/ui";

import { useState, useMemo, useCallback, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Search, Image as ImageIcon, Plus, Trash2, AlertTriangle } from "lucide-react";
import PageHeader from "@/components/dashboard/PageHeader";
import GalleryCard, { SourceGalleryImage } from "@/components/ui/card/GalleryCard";

export type AdminGalleryImage = SourceGalleryImage;

interface GalleryDashboardClientProps {
  initialImages: AdminGalleryImage[];
}

export default function GalleryDashboardClient({
  initialImages,
}: GalleryDashboardClientProps) {
  const router = useRouter();
  const [images, setImages] = useState<AdminGalleryImage[]>(initialImages);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryTab, setCategoryTab] = useState<"ALL" | "EVENTS" | "HERO" | "OTHERS">("ALL");
  const [visibilityFilter, setVisibilityFilter] = useState<"ALL" | "PUBLIC" | "HIDE">("ALL");

  // Delete State
  const [imageToDelete, setImageToDelete] = useState<AdminGalleryImage | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Sync state if initialImages changes
  useEffect(() => {
    setImages(initialImages);
  }, [initialImages]);

  // Silent Refresh Function
  const refreshGallery = useCallback(async () => {
    try {
      const res = await fetch("/api/gallery");
      const json = await res.json();
      if (json.success) {
        setImages(json.data);
      }
    } catch (err) {
      console.error("Failed to refresh gallery:", err);
    }
  }, []);

  // Multi-layer Filtering Logic
  const filteredImages = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return images.filter((img) => {
      // 1. Search Query Filter
      const captionMatch = img.caption?.toLowerCase().includes(query);
      const eventMatch = img.event?.title.toLowerCase().includes(query);
      const locationMatch = img.location?.toLowerCase().includes(query);
      const matchesSearch = !query || captionMatch || eventMatch || locationMatch;

      // 2. Visibility Filter
      const matchesVisibility =
        visibilityFilter === "ALL" ||
        (visibilityFilter === "PUBLIC" && img.isPublic) ||
        (visibilityFilter === "HIDE" && !img.isPublic);

      // 3. Category Tab Filter
      const isEvents = Boolean(img.eventId);
      const isHero = img.isHero;
      const isOthers = !isHero && !isEvents;

      const matchesTab =
        categoryTab === "ALL" ||
        (categoryTab === "EVENTS" && isEvents) ||
        (categoryTab === "HERO" && isHero) ||
        (categoryTab === "OTHERS" && isOthers);

      return matchesSearch && matchesVisibility && matchesTab;
    });
  }, [images, searchQuery, categoryTab, visibilityFilter]);

  // Grouped datasets
  const eventsList = useMemo(
    () => filteredImages.filter((img) => Boolean(img.eventId)),
    [filteredImages]
  );
  const heroList = useMemo(() => filteredImages.filter((img) => img.isHero), [filteredImages]);
  const othersList = useMemo(
    () => filteredImages.filter((img) => !img.isHero && !img.eventId),
    [filteredImages]
  );

  const handleEdit = (img: AdminGalleryImage) => {
    router.push(`/dashboard/gallery/${img.galleryId}/edit`);
  };

  const handleDeletePrompt = (img: AdminGalleryImage) => {
    setImageToDelete(img);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!imageToDelete) return;
    setDeleting(true);

    try {
      const res = await fetch(`/api/gallery/${imageToDelete.galleryId}`, {
        method: "DELETE",
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to delete image");
      }

      toast.success("Image deleted successfully!");
      setImages((prev) => prev.filter((item) => item.galleryId !== imageToDelete.galleryId));
      setDeleteModalOpen(false);
      setImageToDelete(null);
      refreshGallery();
    } catch (err: any) {
      console.error("Delete error:", err);
      toast.error(err.message || "Failed to delete image");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Unified Standard PageHeader */}
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <span>Gallery</span>
            <span className="inline-flex items-center justify-center px-2.5 py-0.5 text-xs sm:text-sm font-semibold rounded-full bg-(--stat-card-bg) text-(--text-secondary) border border-(--border-color) shadow-2xs">
              {images.length}
            </span>
          </span>
        }
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Gallery" },
        ]}
        action={
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-64 lg:w-72">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-(--text-muted) transition"
              />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search gallery..."
                className="w-full rounded-md border border-(--border-color) bg-(--card-bg) py-2 pl-9 pr-3 text-xs placeholder:text-(--text-muted) outline-none transition focus:border-(--btn-primary-bg) focus:ring-2 focus:ring-(--btn-primary-bg)/10"
              />
            </div>

            <Button
              variant="primary"
              size="sm"
              asChild
              className="shrink-0"
            >
              <Link href="/dashboard/gallery/create" className="flex items-center gap-1.5">
                <Plus size={14} />
                <span>Upload Image</span>
              </Link>
            </Button>
          </div>
        }
      >
        {/* Category & Visibility Filter Tabs in PageHeader */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {(["ALL", "EVENTS", "HERO", "OTHERS"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setCategoryTab(tab)}
                className={`rounded-md border border-(--border-color) px-3.5 py-1.5 text-xs font-medium capitalize transition cursor-pointer ${
                  categoryTab === tab
                    ? "bg-(--btn-primary-bg) text-(--btn-primary-text) font-semibold"
                    : "bg-(--card-bg) text-(--text-primary) hover:bg-(--card-hover)"
                }`}
              >
                {tab.toLowerCase()}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 self-end sm:self-auto">
            {(["ALL", "PUBLIC", "HIDE"] as const).map((vis) => (
              <button
                key={vis}
                onClick={() => setVisibilityFilter(vis)}
                className={`rounded-md border border-(--border-color) px-3 py-1.5 text-xs font-medium capitalize transition cursor-pointer ${
                  visibilityFilter === vis
                    ? "bg-(--btn-primary-bg) text-(--btn-primary-text) font-semibold"
                    : "bg-(--card-bg) text-(--text-primary) hover:bg-(--card-hover)"
                }`}
              >
                {vis.toLowerCase()}
              </button>
            ))}
          </div>
        </div>
      </PageHeader>

      {/* Dynamic Image Display Area */}
      {filteredImages.length === 0 ? (
        <Empty className="my-6">
          <EmptyMedia>
            <ImageIcon className="h-6 w-6" />
          </EmptyMedia>
          <EmptyHeader>
            <EmptyTitle>No gallery assets found</EmptyTitle>
            <EmptyDescription>
              No photos match your current search or category filter.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="space-y-10 pt-2">
          {(categoryTab === "ALL" || categoryTab === "EVENTS") && eventsList.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xs font-bold text-(--text-secondary) uppercase tracking-wider">
                Events ({eventsList.length})
              </h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {eventsList.map((img) => (
                  <GalleryCard
                    key={img.galleryId}
                    image={img}
                    aspectRatio="4/3"
                    showActions={true}
                    onEdit={handleEdit}
                    onDelete={handleDeletePrompt}
                  />
                ))}
              </div>
            </section>
          )}

          {(categoryTab === "ALL" || categoryTab === "HERO") && heroList.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xs font-bold text-(--text-secondary) uppercase tracking-wider">
                Hero ({heroList.length})
              </h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-2">
                {heroList.map((img) => (
                  <GalleryCard
                    key={img.galleryId}
                    image={img}
                    aspectRatio="2.25/1"
                    showActions={true}
                    onEdit={handleEdit}
                    onDelete={handleDeletePrompt}
                  />
                ))}
              </div>
            </section>
          )}

          {(categoryTab === "ALL" || categoryTab === "OTHERS") && othersList.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xs font-bold text-(--text-secondary) uppercase tracking-wider">
                Others ({othersList.length})
              </h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {othersList.map((img) => (
                  <GalleryCard
                    key={img.galleryId}
                    image={img}
                    aspectRatio="4/3"
                    showActions={true}
                    onEdit={handleEdit}
                    onDelete={handleDeletePrompt}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Delete Confirmation Modal (Modern UI) */}
      {deleteModalOpen && imageToDelete && (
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
                src={imageToDelete.imageUrl}
                alt={imageToDelete.caption || "Thumbnail"}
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
