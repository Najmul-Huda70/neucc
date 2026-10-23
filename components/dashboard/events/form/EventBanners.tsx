import Image from "next/image";
import { ImagePlus } from "lucide-react";
import Card from "@/components/ui/card/Card";

type EventBannersProps = {
  cardBannerPreview: string;
  detailBannerPreview: string;
  onBannerChange: (file: File | undefined, target: "card" | "detail") => void;
};

export default function EventBanners({
  cardBannerPreview,
  detailBannerPreview,
  onBannerChange,
}: EventBannersProps) {
  return (
    <Card padding="lg" hoverEffect={false} className="space-y-5">
      <h2 className="text-base font-bold text-(--text-primary) border-b border-(--border-color) pb-3">
        2. Event Banners
      </h2>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-xs font-semibold text-(--text-primary)">
          Card Banner <span className="font-normal text-(--text-muted)">(2.2:1 ratio)</span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => onBannerChange(e.target.files?.[0], "card")}
            className="mt-1 w-full rounded-md border border-(--border-color) bg-(--card-bg) p-2 text-xs file:mr-3 file:rounded-md file:border-0 file:bg-(--card-hover) file:px-3 file:py-1 file:text-xs file:font-semibold cursor-pointer"
          />
        </label>

        <label className="block text-xs font-semibold text-(--text-primary)">
          Detail Banner <span className="font-normal text-(--text-muted)">(2.2:1 ratio)</span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => onBannerChange(e.target.files?.[0], "detail")}
            className="mt-1 w-full rounded-md border border-(--border-color) bg-(--card-bg) p-2 text-xs file:mr-3 file:rounded-md file:border-0 file:bg-(--card-hover) file:px-3 file:py-1 file:text-xs file:font-semibold cursor-pointer"
          />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 pt-2">
        {[
          { label: "Card Banner Preview", preview: cardBannerPreview },
          { label: "Detail Banner Preview", preview: detailBannerPreview },
        ].map(({ label, preview }) =>
          preview ? (
            <div key={label} className="relative aspect-[2.2/1] overflow-hidden rounded-xl border border-(--border-color) bg-(--card-hover)">
              <Image src={preview} alt={label} fill unoptimized sizes="(max-width: 640px) 100vw, 640px" className="object-cover" />
              <div className="absolute bottom-0 left-0 right-0 bg-black/60 px-3 py-1.5 text-[10px] font-bold text-white backdrop-blur-xs">
                {label}
              </div>
            </div>
          ) : (
            <div key={label} className="flex aspect-[2.2/1] items-center justify-center gap-2 rounded-xl border border-dashed border-(--border-color) bg-(--card-hover)/30 text-xs font-medium text-(--text-muted)">
              <ImagePlus size={18} /> {label}
            </div>
          )
        )}
      </div>
    </Card>
  );
}