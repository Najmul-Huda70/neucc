"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import {
  EmptyStateCard,
  GalleryCard,
  SourceGalleryImage,
} from "@/components/ui";

// Dynamically import the heavy lightbox preview modal to prune public bundle
const GalleryPreviewModal = dynamic(
  () => import("@/components/ui/modal/GalleryPreviewModal"),
  { ssr: false }
);

type Props = {
  images: SourceGalleryImage[];
  searchQuery?: string;
};

export default function GalleryClient({ images, searchQuery = "" }: Props) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (!images || images.length === 0) {
    return (
      <EmptyStateCard
        title="No Images Found"
        description={
          searchQuery
            ? "No photos match your current search criteria. Try a different keyword."
            : "Gallery photos will appear here soon."
        }
      />
    );
  }

  return (
    <div className="space-y-8">
      {/* Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((img, idx) => (
          <GalleryCard
            key={img.galleryId}
            image={img}
            priority={idx < 3}
            onClick={() => setSelectedIndex(idx)}
          />
        ))}
      </div>

      {/* Enhanced Full Lightbox Modal (Loaded on-demand only when an image is clicked) */}
      {selectedIndex !== null && (
        <GalleryPreviewModal
          isOpen={selectedIndex !== null}
          onClose={() => setSelectedIndex(null)}
          images={images}
          currentIndex={selectedIndex}
          onIndexChange={(newIndex) => setSelectedIndex(newIndex)}
        />
      )}
    </div>
  );
}