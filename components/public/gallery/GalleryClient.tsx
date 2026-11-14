"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import {
  SearchInput,
  SourceGalleryImage,
  EventPagination,
} from "@/components/ui";
import GalleryGrid from "./GalleryGrid";

// Dynamically import the heavy lightbox preview modal to prune bundle
const GalleryPreviewModal = dynamic(
  () => import("@/components/ui/modal/GalleryPreviewModal"),
  { ssr: false }
);

const PAGE_SIZE = 60;

type Props = {
  initialImages: SourceGalleryImage[];
  initialSearch?: string;
  initialPage?: number;
};

export default function GalleryClient({
  initialImages = [],
  initialSearch = "",
  initialPage = 1,
}: Props) {
  const searchParams = useSearchParams();
  const galleryContainerRef = useRef<HTMLDivElement>(null);

  const currentSearchParam = searchParams.get("search") || initialSearch || "";
  const currentPageParam = Number(searchParams.get("page")) || initialPage || 1;

  const [activeSearch, setActiveSearch] = useState<string>(currentSearchParam);
  const [currentPage, setCurrentPage] = useState<number>(currentPageParam);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  // Sync state if URL search query changes (e.g. search form execution or navigation)
  useEffect(() => {
    const nextSearch = searchParams.get("search") || initialSearch || "";
    const nextPage = Number(searchParams.get("page")) || initialPage || 1;
    setActiveSearch(nextSearch);
    setCurrentPage(nextPage);
  }, [searchParams, initialSearch, initialPage]);

  // Support native browser popstate (back / forward navigation)
  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      setActiveSearch(params.get("search") || "");
      setCurrentPage(Number(params.get("page")) || 1);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);

    const params = new URLSearchParams(window.location.search);
    if (page > 1) {
      params.set("page", String(page));
    } else {
      params.delete("page");
    }
    const queryString = params.toString();
    const newUrl = `${window.location.pathname}${queryString ? `?${queryString}` : ""}`;
    window.history.replaceState(null, "", newUrl);

    // Smoothly scroll back to top of gallery grid
    if (typeof window !== "undefined") {
      const topOffset = galleryContainerRef.current?.offsetTop ?? 0;
      window.scrollTo({
        top: Math.max(0, topOffset - 80),
        behavior: "smooth",
      });
    }
  };

  const query = activeSearch.toLowerCase().trim();

  // Instant in-memory search filtering over all gallery photos
  const filteredImages = useMemo(() => {
    return initialImages.filter((img) => {
      if (!query) return true;
      const captionMatch = img.caption?.toLowerCase().includes(query);
      const eventMatch = img.event?.title?.toLowerCase().includes(query);
      const locationMatch = img.location?.toLowerCase().includes(query);
      return captionMatch || eventMatch || locationMatch;
    });
  }, [initialImages, query]);

  // Pagination calculation: 60 photos per page
  const totalFilteredCount = filteredImages.length;
  const totalPages = Math.max(1, Math.ceil(totalFilteredCount / PAGE_SIZE));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

  // Slice exactly up to 60 photos for the current page
  const paginatedImages = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * PAGE_SIZE;
    return filteredImages.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredImages, safeCurrentPage]);

  return (
    <div className="space-y-8" ref={galleryContainerRef}>
      {/* 1. Top Header with Reusable Search Input - ALWAYS DISPLAYED, ZERO BLINK */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-2">
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl text-(--text-primary)">
          Gallery
        </h1>

        <SearchInput
          initialValue={activeSearch}
          placeholder="Search by caption, event, location..."
          paramName="search"
          className="w-full sm:w-64 lg:w-80"
        />
      </header>

      {/* 2. TanStack Virtualized Gallery Grid */}
      <GalleryGrid
        images={paginatedImages}
        onSelectImage={(_, index) => setSelectedIndex(index)}
        searchQuery={activeSearch}
      />

      {/* 3. Pagination Bar (automatically hidden if <= 60 photos) */}
      <EventPagination
        currentPage={safeCurrentPage}
        totalItems={totalFilteredCount}
        pageSize={PAGE_SIZE}
        itemLabel="photos"
        onPageChange={handlePageChange}
      />

      {/* 4. Lightbox Preview Modal */}
      {selectedIndex !== null && (
        <GalleryPreviewModal
          isOpen={selectedIndex !== null}
          onClose={() => setSelectedIndex(null)}
          images={paginatedImages}
          currentIndex={selectedIndex}
          onIndexChange={(newIndex) => setSelectedIndex(newIndex)}
        />
      )}
    </div>
  );
}
