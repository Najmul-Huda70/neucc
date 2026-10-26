"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { type Area } from "react-easy-crop";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion"; // 👈 Framer Motion import করা হলো
import Button from "@/components/ui/Button";
import { getCroppedImg } from "@/lib/cropImage";
import { EventFormData, eventFormSchema } from "@/lib/validationSchema/eventForm";
import EventBasicInfo from "./form/EventBasicInfo";
import EventBanners from "./form/EventBanners";
import EventMarkdownEditor from "./form/EventMarkdownEditor";
import EventImageCropperModal from "./form/EventImageCropperModal";

type EventRecord = {
  eventId: string;
  title: string;
  shortDescription: string;
  description: string;
  type: string;
  status: string;
  cardBannerUrl?: string | null;
  detailBannerUrl?: string | null;
  startDate?: string | Date | null;
  endDate?: string | Date | null;
  committeeId: string;
  committee?: {
    type: string;
    year: number;
  };
};

type Committee = {
  committeeId: string;
  type: string;
  year: number;
  status?: string;
};

type EventFormProps = {
  event?: EventRecord | null;
  activeCommittee?: Committee | null;
};

const formatDateForInput = (dateVal?: string | Date | null) => {
  if (!dateVal) return "";
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 16);
};

export default function EventForm({ event, activeCommittee }: EventFormProps) {
  const router = useRouter();

  const [cardBannerFile, setCardBannerFile] = useState<File | null>(null);
  const [detailBannerFile, setDetailBannerFile] = useState<File | null>(null);
  const [cardBannerPreview, setCardBannerPreview] = useState(event?.cardBannerUrl ?? "");
  const [detailBannerPreview, setDetailBannerPreview] = useState(event?.detailBannerUrl ?? "");
  const [cropTarget, setCropTarget] = useState<"card" | "detail" | null>(null);
  const [cropSource, setCropSource] = useState("");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [markdownView, setMarkdownView] = useState<"write" | "preview">("write");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EventFormData>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      title: event?.title ?? "",
      shortDescription: event?.shortDescription ?? "",
      description: event?.description ?? "",
      type: (event?.type as EventFormData["type"]) ?? "WORKSHOP",
      status: (event?.status as EventFormData["status"]) ?? "DRAFT",
      startDate: formatDateForInput(event?.startDate) as any,
      endDate: formatDateForInput(event?.endDate) as any,
      committeeId: event?.committeeId ?? activeCommittee?.committeeId ?? "",
    },
  });

  useEffect(() => {
    if (event?.committeeId) {
      setValue("committeeId", event.committeeId);
    } else if (activeCommittee?.committeeId) {
      setValue("committeeId", activeCommittee.committeeId);
    }
  }, [event, activeCommittee, setValue]);

  const handleBannerChange = (file: File | undefined, target: "card" | "detail") => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setServerError("Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setServerError("Image must be 5 MB or smaller.");
      return;
    }
    setServerError(null);
    setCropTarget(target);
    setCropSource(URL.createObjectURL(file));
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
  };

  const handleAdjustCrop = (target: "card" | "detail") => {
    const sourceUrl = target === "card" ? cardBannerPreview : detailBannerPreview;
    if (!sourceUrl) return;
    setServerError(null);
    setCropTarget(target);
    setCropSource(sourceUrl);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
  };

  const handleRemoveBanner = (target: "card" | "detail") => {
    if (target === "card") {
      setCardBannerFile(null);
      setCardBannerPreview("");
    } else {
      setDetailBannerFile(null);
      setDetailBannerPreview("");
    }
  };

  const cancelCrop = () => {
    if (cropSource.startsWith("blob:")) {
      URL.revokeObjectURL(cropSource);
    }
    setCropTarget(null);
    setCropSource("");
    setCroppedAreaPixels(null);
  };

  const applyCrop = async () => {
    if (!cropTarget || !cropSource || !croppedAreaPixels) return;
    try {
      const file = await getCroppedImg(cropSource, croppedAreaPixels, 1100, 500, `${cropTarget}-banner.jpg`);
      const preview = URL.createObjectURL(file);
      if (cropTarget === "card") {
        setCardBannerFile(file);
        setCardBannerPreview(preview);
      } else {
        setDetailBannerFile(file);
        setDetailBannerPreview(preview);
      }
      cancelCrop();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Unable to crop the image.");
    }
  };

  const handleMarkdownFile = async (file?: File) => {
    if (!file) return;
    if (!/\.(md|markdown)$/i.test(file.name)) {
      setServerError("Please choose a Markdown file (.md or .markdown).");
      return;
    }
    setServerError(null);
    const content = await file.text();
    setValue("description", content, { shouldValidate: true });
    setMarkdownView("write");
  };

  const uploadBanner = async (file: File | null, currentPreviewUrl: string) => {
    if (file) {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/uploads", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to upload banner.");
      return data.data.url as string;
    }
    return currentPreviewUrl || null;
  };

  const onSubmit = async (data: EventFormData) => {
    setLoading(true);
    setServerError(null);
    try {
      const [cardBannerUrl, detailBannerUrl] = await Promise.all([
        uploadBanner(cardBannerFile, cardBannerPreview),
        uploadBanner(detailBannerFile, detailBannerPreview),
      ]);

      const payload = { ...data, cardBannerUrl, detailBannerUrl };

      const response = await fetch(event ? `/api/events/${event.eventId}` : "/api/events", {
        method: event ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to save event.");

      router.push("/dashboard/events");
      router.refresh();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Unable to save event.");
    } finally {
      setLoading(false);
    }
  };

  const committeeLabel = event?.committee
    ? `${event.committee.type} Committee · ${event.committee.year}`
    : activeCommittee
    ? `${activeCommittee.type} Committee · ${activeCommittee.year}`
    : "No active committee found";

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="mx-auto max-w-4xl space-y-6"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Error Alert with Smooth Animation */}
        <AnimatePresence>
          {serverError && (
            <motion.div 
              initial={{ opacity: 0, height: 0, scale: 0.95 }}
              animate={{ opacity: 1, height: "auto", scale: 1 }}
              exit={{ opacity: 0, height: 0, scale: 0.95 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs font-semibold text-red-600">
                {serverError}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form Sections with Staggered Fade-in */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <EventBasicInfo
            register={register}
            errors={errors}
            watch={watch}
            event={event}
            activeCommittee={activeCommittee}
            committeeLabel={committeeLabel}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <EventBanners
            cardBannerPreview={cardBannerPreview}
            detailBannerPreview={detailBannerPreview}
            onBannerChange={handleBannerChange}
            onAdjustCrop={handleAdjustCrop}
            onRemoveBanner={handleRemoveBanner}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <EventMarkdownEditor
            register={register}
            errors={errors}
            watch={watch}
            markdownView={markdownView}
            setMarkdownView={setMarkdownView}
            onMarkdownFile={handleMarkdownFile}
          />
        </motion.div>

        {/* Action Bar */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="flex items-center justify-end gap-3 pt-2"
        >
          <Button type="button" variant="secondary" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={loading}>
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Saving...
              </>
            ) : event ? (
              "Save Changes"
            ) : (
              "Create Event"
            )}
          </Button>
        </motion.div>
      </form>

      <EventImageCropperModal
        cropTarget={cropTarget}
        cropSource={cropSource}
        crop={crop}
        zoom={zoom}
        croppedAreaPixels={croppedAreaPixels}
        setCrop={setCrop}
        setZoom={setZoom}
        setCroppedAreaPixels={setCroppedAreaPixels}
        cancelCrop={cancelCrop}
        applyCrop={applyCrop}
      />
    </motion.div>
  );
}