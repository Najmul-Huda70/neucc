"use client";
import {
  Button,
  UserAvatar,
} from "@/components/ui";

import { useState, useRef, ReactNode } from "react";
import { UploadCloud, Crop } from "lucide-react";
import Cropper, { type Area } from "react-easy-crop";
import { removeBackground } from "@imgly/background-removal"; // লাইব্রেরি ইমপোর্ট

interface ImageCropTabProps {
  title: string;
  description: string;
  currentImage?: string | null;
  maxSizeMB?: number;
  aspect: number;
  cropShape?: "rect" | "round";
  fieldName: "image" | "signature";
  onUpdateSuccess: () => void;
  onError: (msg: string) => void;
  icon?: ReactNode;
}

// ক্রপ এবং সিগনেচারের ক্ষেত্রে ব্যাকগ্রাউন্ড রিমুভ করার ফাংশন
async function createCroppedFile(
  imageSrc: string,
  crop: Area,
  fileName: string,
  fileType: string,
  fieldName: string
): Promise<File> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.onload = async () => {
      const canvas = document.createElement("canvas");
      canvas.width = crop.width;
      canvas.height = crop.height;
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        reject(new Error("Unable to prepare cropped image."));
        return;
      }

      // ১. ক্রপ করা অংশ ক্যানভাসে আঁকা
      ctx.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, crop.width, crop.height);

      canvas.toBlob(async (blob) => {
        if (!blob) {
          reject(new Error("Unable to export cropped image."));
          return;
        }

        let finalBlob: Blob = blob;

        // ২. যদি সিগনেচার হয়, তবে @imgly/background-removal দিয়ে ব্যাকগ্রাউন্ড রিমুভ করা
        if (fieldName === "signature") {
          try {
            // লাইব্রেরি ব্রাউজারে এআই মডেল চালিয়ে ব্যাকগ্রাউন্ড ট্রান্সপারেন্ট করে দিবে
            finalBlob = await removeBackground(blob);
          } catch (err) {
            console.error("Background removal failed:", err);
            // ফেইল করলে নরমাল ব্লবই থাকবে
          }
        }

        resolve(new File([finalBlob], fileName, { type: "image/png" }));
      }, "image/png", 0.95);
    };
    image.onerror = () => reject(new Error("Unable to load image."));
    image.src = imageSrc;
  });
}

export default function ImageCropTab({
  title,
  description,
  currentImage,
  maxSizeMB = 5,
  aspect,
  cropShape = "rect",
  fieldName,
  onUpdateSuccess,
  onError,
  icon,
}: ImageCropTabProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageSrc, setImageSrc] = useState<string>("");
  const [isCropping, setIsCropping] = useState(false);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [uploading, setUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      onError("Please select a valid image file.");
      return;
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      onError(`Image size should be maximum ${maxSizeMB}MB.`);
      return;
    }
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setImageSrc(reader.result as string);
      setIsCropping(true);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleSave = async () => {
    if (!croppedAreaPixels || !imageSrc) return;
    setUploading(true);

    try {
      const fileName = fieldName === "image" ? "profile.jpg" : "signature.png";
      const fileType = fieldName === "image" ? "image/jpeg" : "image/png";

      // ব্যাকগ্রাউন্ড রিমুভালসহ ক্রপ করা ফাইল তৈরি
      const croppedFile = await createCroppedFile(imageSrc, croppedAreaPixels, fileName, fileType, fieldName);

      const formData = new FormData();
      formData.append(fieldName, croppedFile);

      const res = await fetch("/api/profile", {
        method: "PATCH",
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        setIsCropping(false);
        setImageSrc("");
        setSelectedFile(null);
        onUpdateSuccess();
      } else {
        onError(data.error || "Failed to update.");
      }
    } catch (err) {
      onError("An error occurred while uploading.");
    } finally {
      setUploading(false);
    }
  };

  const handleDiscard = () => {
    setSelectedFile(null);
    setImageSrc("");
    setIsCropping(false);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
      <div className="space-y-1">
        <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
          {icon} {title}
        </h3>
        <p className="text-xs text-slate-500 leading-relaxed">{description}</p>
      </div>

      <div className="md:col-span-2 space-y-4">
        {isCropping ? (
          <div className="p-4 border border-slate-200 rounded-xl bg-slate-50 space-y-4">
            <p className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
              <Crop className="w-4 h-4 text-teal-600" /> Adjust and crop your image:
            </p>
            <div className="relative w-full bg-black rounded-xl overflow-hidden" style={{ aspectRatio: aspect === 1 ? "1 / 1" : `${aspect} / 1`, maxHeight: "350px" }}>
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={aspect}
                cropShape={cropShape}
                showGrid={aspect !== 1}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_, areaPixels) => setCroppedAreaPixels(areaPixels)}
              />
            </div>
            <label className="block text-xs font-semibold text-slate-700">
              Zoom: {zoom.toFixed(1)}x
              <input type="range" min={1} max={3} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="mt-1 w-full accent-teal-600" />
            </label>
          </div>
        ) : (
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors flex flex-col items-center justify-center ${isDragOver ? "border-teal-500 bg-teal-50/30" : "border-slate-200 hover:border-slate-300"
              }`}
          >
            {currentImage ? (
              <div className="mb-3">
                {aspect === 1 ? (
                  <UserAvatar
                    image={currentImage}
                    name={title}
                    className="w-20 h-20 border-2 border-teal-600 shadow-xs"
                  />
                ) : (
                  <img
                    src={currentImage}
                    alt={title}
                    className="h-16 w-48 object-contain border border-slate-200 rounded-lg bg-white shadow-2xs"
                  />
                )}
              </div>
            ) : (
              <UploadCloud className="w-10 h-10 text-slate-400 mb-2" />
            )}

            <p className="text-xs sm:text-sm text-slate-600 font-medium">Drag/upload {title.toLowerCase()}</p>
            <p className="text-[11px] text-slate-400 mt-1">PNG, JPG up to {maxSizeMB}MB</p>

            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 rounded-xl border-slate-300 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer shadow-2xs"
            >
              Upload
            </Button>

            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => handleFileSelect(e.target.files?.[0])}
              accept="image/*"
              className="hidden"
            />
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          {isCropping && (
            <Button
              type="button"
              variant="outline"
              onClick={handleDiscard}
              disabled={uploading}
              className="rounded-xl border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Discard
            </Button>
          )}

          <Button
            type="button"
            onClick={handleSave}
            disabled={(!selectedFile && !isCropping) || uploading}
            isLoading={uploading}
            className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white shadow-xs cursor-pointer"
          >
            Save changes
          </Button>
        </div>
      </div>
    </div>
  );
}