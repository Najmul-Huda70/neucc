"use client";
import Cropper from "react-easy-crop";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/Button";

type EventImageCropperModalProps = {
  cropTarget: "card" | "detail" | null;
  cropSource: string;
  crop: { x: number; y: number };
  zoom: number;
  croppedAreaPixels: any;
  setCrop: (crop: { x: number; y: number }) => void;
  setZoom: (zoom: number) => void;
  setCroppedAreaPixels: (pixels: any) => void;
  cancelCrop: () => void;
  applyCrop: () => void;
};

export default function EventImageCropperModal({
  cropTarget,
  cropSource,
  crop,
  zoom,
  croppedAreaPixels,
  setCrop,
  setZoom,
  setCroppedAreaPixels,
  cancelCrop,
  applyCrop,
}: EventImageCropperModalProps) {
  if (!cropTarget || !cropSource) return null;

  return (
    <Modal
      isOpen={true}
      onClose={cancelCrop}
      title={cropTarget === "card" ? "Crop Card Banner" : "Crop Detail Banner"}
      description="Drag the image and adjust zoom to fit the 2.2:1 frame."
      maxWidth="lg"
    >
      <div className="relative mx-auto w-full overflow-hidden rounded-xl bg-black aspect-[2.2/1]">
        <Cropper
          image={cropSource}
          crop={crop}
          zoom={zoom}
          aspect={2.2}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_, areaPixels) => setCroppedAreaPixels(areaPixels)}
          showGrid
          objectFit="contain"
        />
      </div>

      <label className="mt-4 block text-xs font-semibold text-(--text-primary)">
        Zoom Level
        <input
          type="range"
          min={1}
          max={3}
          step={0.05}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="mt-2 w-full accent-(--btn-primary-bg) cursor-pointer"
        />
      </label>

      <div className="mt-6 flex justify-end gap-3 border-t border-(--border-color) pt-4">
        <Button type="button" variant="secondary" size="sm" onClick={cancelCrop}>
          Cancel
        </Button>
        <Button
          type="button"
          variant="primary"
          size="sm"
          disabled={!croppedAreaPixels}
          onClick={applyCrop}
        >
          Use Cropped Image
        </Button>
      </div>
    </Modal>
  );
}