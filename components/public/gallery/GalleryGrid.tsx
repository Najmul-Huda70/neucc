"use client";

import { useRef, useState, useEffect } from "react";
import { useWindowVirtualizer } from "@tanstack/react-virtual";
import {
  EmptyStateCard,
  GalleryCard,
  SourceGalleryImage,
} from "@/components/ui";

type GalleryGridProps = {
  images: SourceGalleryImage[];
  onSelectImage: (image: SourceGalleryImage, index: number) => void;
  searchQuery?: string;
};

function useResponsiveColumns() {
  const [columns, setColumns] = useState(3);

  useEffect(() => {
    const updateColumns = () => {
      const width = window.innerWidth;
      if (width < 640) {
        setColumns(1);
      } else if (width < 1024) {
        setColumns(2);
      } else {
        setColumns(3);
      }
    };

    updateColumns();
    window.addEventListener("resize", updateColumns);
    return () => window.removeEventListener("resize", updateColumns);
  }, []);

  return columns;
}

export default function GalleryGrid({
  images,
  onSelectImage,
  searchQuery = "",
}: GalleryGridProps) {
  const columns = useResponsiveColumns();
  const parentRef = useRef<HTMLDivElement>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [scrollMargin, setScrollMargin] = useState(0);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const updateOffset = () => {
      if (parentRef.current) {
        setScrollMargin(parentRef.current.offsetTop);
      }
    };
    updateOffset();
    window.addEventListener("resize", updateOffset);
    return () => window.removeEventListener("resize", updateOffset);
  }, [isMounted]);

  const rowCount = Math.ceil((images?.length || 0) / columns);

  const virtualizer = useWindowVirtualizer({
    count: rowCount,
    estimateSize: () => 400,
    overscan: 2,
    scrollMargin,
  });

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

  // Initial SSR render for instant FCP/LCP & search engine indexing
  if (!isMounted) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {images.slice(0, 9).map((img, idx) => (
          <GalleryCard
            key={img.galleryId}
            image={img}
            priority={idx < 3}
            onClick={() => onSelectImage(img, idx)}
          />
        ))}
      </div>
    );
  }

  const virtualRows = virtualizer.getVirtualItems();

  return (
    <div
      ref={parentRef}
      className="relative w-full"
      style={{
        minHeight: `${virtualizer.getTotalSize()}px`,
      }}
    >
      {virtualRows.map((virtualRow) => {
        const startIndex = virtualRow.index * columns;
        const rowImages = images.slice(startIndex, startIndex + columns);

        return (
          <div
            key={virtualRow.key}
            data-index={virtualRow.index}
            ref={virtualizer.measureElement}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              transform: `translateY(${virtualRow.start - virtualizer.options.scrollMargin}px)`,
            }}
            className="pb-5"
          >
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {rowImages.map((img, idx) => (
                <GalleryCard
                  key={img.galleryId}
                  image={img}
                  priority={virtualRow.index === 0 && idx < 3}
                  onClick={() => onSelectImage(img, startIndex + idx)}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
