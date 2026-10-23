"use client";

import Image from "next/image";
import { useRef, ChangeEvent, DragEvent, ClipboardEvent, useState } from "react";
import { ImagePlus, Upload, Crop, Trash2 } from "lucide-react";
import Card from "@/components/ui/card/Card";

type EventBannersProps = {
  cardBannerPreview: string;
  detailBannerPreview: string;
  onBannerChange: (file: File | undefined, target: "card" | "detail") => void;
  onAdjustCrop: (target: "card" | "detail") => void;
  onRemoveBanner: (target: "card" | "detail") => void;
};

export default function EventBanners({
  cardBannerPreview,
  detailBannerPreview,
  onBannerChange,
  onAdjustCrop,
  onRemoveBanner,
}: EventBannersProps) {
  const cardFileInputRef = useRef<HTMLInputElement>(null);
  const detailFileInputRef = useRef<HTMLInputElement>(null);

  // Drag over states for visual feedback
  const [isDraggingCard, setIsDraggingCard] = useState(false);
  const [isDraggingDetail, setIsDraggingDetail] = useState(false);

  // File Change Handler
  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>, target: "card" | "detail") => {
    const file = e.target.files?.[0];
    if (file) {
      onBannerChange(file, target);
    }
    e.target.value = "";
  };

  // Helper for processing dropped/pasted files
  const processImageFile = (file: File | undefined, target: "card" | "detail") => {
    if (file && file.type.startsWith("image/")) {
      onBannerChange(file, target);
    }
  };

  // Drag Handlers
  const handleDragOver = (e: DragEvent<HTMLDivElement>, target: "card" | "detail") => {
    e.preventDefault();
    e.stopPropagation();
    if (target === "card") setIsDraggingCard(true);
    else setIsDraggingDetail(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>, target: "card" | "detail") => {
    e.preventDefault();
    e.stopPropagation();
    if (target === "card") setIsDraggingCard(false);
    else setIsDraggingDetail(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, target: "card" | "detail") => {
    e.preventDefault();
    e.stopPropagation();
    if (target === "card") setIsDraggingCard(false);
    else setIsDraggingDetail(false);

    const file = e.dataTransfer.files?.[0];
    processImageFile(file, target);
  };

  // Copy-Paste Handler
  const handlePaste = (e: ClipboardEvent<HTMLDivElement>, target: "card" | "detail") => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf("image") !== -1) {
        const file = items[i].getAsFile();
        if (file) {
          processImageFile(file, target);
          break;
        }
      }
    }
  };

  return (
    <Card padding="lg" hoverEffect={false} className="space-y-6">
      <div className="flex items-center justify-between border-b border-(--border-color) pb-3">
        <div>
          <h2 className="text-base font-bold text-(--text-primary)">
            2. Event Banners
          </h2>
          <p className="text-xs text-(--text-muted) mt-0.5">
            Upload, crop or paste banners for card and detail views.
          </p>
        </div>
      </div>

      {/* Hidden file inputs */}
      <input
        ref={cardFileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFileSelect(e, "card")}
      />
      <input
        ref={detailFileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFileSelect(e, "detail")}
      />

      <div className="grid gap-6 sm:grid-cols-2">
        {/* ================= CARD BANNER ================= */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-(--text-primary)">Card Banner</span>
            <span className="text-[11px] font-mono text-(--text-muted) bg-(--bg-app) px-2 py-0.5 rounded-full border border-(--border-color)">
              2.2:1 Ratio
            </span>
          </div>

          <div
            tabIndex={0}
            onDragOver={(e) => handleDragOver(e, "card")}
            onDragLeave={(e) => handleDragLeave(e, "card")}
            onDrop={(e) => handleDrop(e, "card")}
            onPaste={(e) => handlePaste(e, "card")}
            className="outline-none focus:ring-2 focus:ring-amber-500/50 rounded-2xl"
          >
            {cardBannerPreview ? (
              <div
                className={`relative aspect-[2.2/1] w-full overflow-hidden rounded-2xl border transition-all duration-200 ${
                  isDraggingCard
                    ? "border-amber-500 ring-2 ring-amber-500/50 bg-amber-500/10"
                    : "border-(--border-color) bg-zinc-950 shadow-sm"
                } group`}
              >
                <Image
                  src={cardBannerPreview}
                  alt="Card Banner Preview"
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 100vw, 640px"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />

                {/* Hover Actions Overlay */}
                <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center gap-2 p-3">
                  <button
                    type="button"
                    onClick={() => cardFileInputRef.current?.click()}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/95 hover:bg-white text-zinc-900 text-xs font-semibold shadow-lg transition active:scale-95 cursor-pointer"
                  >
                    <Upload size={13} /> Change
                  </button>
                  <button
                    type="button"
                    onClick={() => onAdjustCrop("card")}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold shadow-lg shadow-amber-500/20 transition active:scale-95 cursor-pointer"
                  >
                    <Crop size={13} /> Crop & Zoom
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveBanner("card")}
                    className="p-1.5 rounded-lg bg-red-500/80 hover:bg-red-600 text-white transition active:scale-95 cursor-pointer shadow-lg"
                    title="Remove Banner"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

                <div className="absolute bottom-0 left-0 right-0 bg-black/60 px-3 py-1.5 text-[10px] font-bold text-white backdrop-blur-xs pointer-events-none">
                  Card Banner Preview
                </div>
              </div>
            ) : (
              <div
                onClick={() => cardFileInputRef.current?.click()}
                className={`flex aspect-[2.2/1] w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed transition-all duration-200 cursor-pointer p-4 text-center ${
                  isDraggingCard
                    ? "border-amber-500 bg-amber-500/10 text-amber-500 scale-[1.01]"
                    : "border-(--border-color) bg-(--bg-app)/50 text-(--text-muted) hover:border-amber-500/50 hover:bg-(--card-hover)"
                }`}
              >
                <div className="p-3 rounded-full bg-(--card-bg) border border-(--border-color) text-(--text-primary) shadow-sm">
                  <ImagePlus size={20} />
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-(--text-primary)">
                    Click, Drag & Drop or Paste Image
                  </p>
                  <p className="text-[10px] text-(--text-muted)">
                    PNG, JPG or WEBP · <kbd className="px-1 py-0.5 bg-(--card-bg) rounded border border-(--border-color) font-mono">Ctrl+V</kbd> to paste
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ================= DETAIL BANNER ================= */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-(--text-primary)">Detail Banner</span>
            <span className="text-[11px] font-mono text-(--text-muted) bg-(--bg-app) px-2 py-0.5 rounded-full border border-(--border-color)">
              2.2:1 Ratio
            </span>
          </div>

          <div
            tabIndex={0}
            onDragOver={(e) => handleDragOver(e, "detail")}
            onDragLeave={(e) => handleDragLeave(e, "detail")}
            onDrop={(e) => handleDrop(e, "detail")}
            onPaste={(e) => handlePaste(e, "detail")}
            className="outline-none focus:ring-2 focus:ring-amber-500/50 rounded-2xl"
          >
            {detailBannerPreview ? (
              <div
                className={`relative aspect-[2.2/1] w-full overflow-hidden rounded-2xl border transition-all duration-200 ${
                  isDraggingDetail
                    ? "border-amber-500 ring-2 ring-amber-500/50 bg-amber-500/10"
                    : "border-(--border-color) bg-zinc-950 shadow-sm"
                } group`}
              >
                <Image
                  src={detailBannerPreview}
                  alt="Detail Banner Preview"
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 100vw, 640px"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />

                {/* Hover Actions Overlay */}
                <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center gap-2 p-3">
                  <button
                    type="button"
                    onClick={() => detailFileInputRef.current?.click()}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/95 hover:bg-white text-zinc-900 text-xs font-semibold shadow-lg transition active:scale-95 cursor-pointer"
                  >
                    <Upload size={13} /> Change
                  </button>
                  <button
                    type="button"
                    onClick={() => onAdjustCrop("detail")}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold shadow-lg shadow-amber-500/20 transition active:scale-95 cursor-pointer"
                  >
                    <Crop size={13} /> Crop & Zoom
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveBanner("detail")}
                    className="p-1.5 rounded-lg bg-red-500/80 hover:bg-red-600 text-white transition active:scale-95 cursor-pointer shadow-lg"
                    title="Remove Banner"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

                <div className="absolute bottom-0 left-0 right-0 bg-black/60 px-3 py-1.5 text-[10px] font-bold text-white backdrop-blur-xs pointer-events-none">
                  Detail Banner Preview
                </div>
              </div>
            ) : (
              <div
                onClick={() => detailFileInputRef.current?.click()}
                className={`flex aspect-[2.2/1] w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed transition-all duration-200 cursor-pointer p-4 text-center ${
                  isDraggingDetail
                    ? "border-amber-500 bg-amber-500/10 text-amber-500 scale-[1.01]"
                    : "border-(--border-color) bg-(--bg-app)/50 text-(--text-muted) hover:border-amber-500/50 hover:bg-(--card-hover)"
                }`}
              >
                <div className="p-3 rounded-full bg-(--card-bg) border border-(--border-color) text-(--text-primary) shadow-sm">
                  <ImagePlus size={20} />
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-(--text-primary)">
                    Click, Drag & Drop or Paste Image
                  </p>
                  <p className="text-[10px] text-(--text-muted)">
                    PNG, JPG or WEBP · <kbd className="px-1 py-0.5 bg-(--card-bg) rounded border border-(--border-color) font-mono">Ctrl+V</kbd> to paste
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}