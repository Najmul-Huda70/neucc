"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, X } from "lucide-react";
import Cropper, { type Area } from "react-easy-crop";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { getCroppedImg } from "@/lib/cropImage";

// --- 1. Zod Validation Schema ---
const eventFormSchema = z.object({
  title: z.string().min(1, "Event title is required"),
  shortDescription: z
    .string()
    .min(1, "Short description is required")
    .max(200, "Short description cannot exceed 200 characters"),
  description: z.string().min(1, "Description is required"),
  type: z.enum(["WORKSHOP", "SEMINAR", "CONFERENCE", "CONTEST", "ELECTION", "OTHER"]),
  status: z.enum(["DRAFT", "PUBLISHED", "CANCELLED", "COMPLETED"]),
  committeeId: z.string().min(1, "Active committee selection is required"),
});

export type EventFormData = z.infer<typeof eventFormSchema>;

type EventRecord = {
  eventId: string;
  title: string;
  shortDescription: string;
  description: string;
  type: string;
  status: string;
  cardBannerUrl?: string | null;
  detailBannerUrl?: string | null;
  committeeId: string;
};

type Committee = {
  committeeId: string;
  type: string;
  year: number;
  status: string;
};

type EventFormModalProps = {
  isOpen: boolean;
  event?: EventRecord | null;
  mode?: "all" | "images" | "details" | "description";
  onClose: () => void;
  onSaved: () => void;
};

const eventTypes = ["WORKSHOP", "SEMINAR", "CONFERENCE", "CONTEST", "ELECTION", "OTHER"] as const;
const eventStatuses = ["DRAFT", "PUBLISHED", "CANCELLED", "COMPLETED"] as const;

export default function EventFormModal({ isOpen, event, mode = "all", onClose, onSaved }: EventFormModalProps) {
  const [step, setStep] = useState<1 | 2>(() => (mode === "description" ? 2 : 1));
  const [committees, setCommittees] = useState<Committee[]>([]);
  
  // Image Crop States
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
  const [loadingCommittees, setLoadingCommittees] = useState(!event);
  const [serverError, setServerError] = useState<string | null>(null);
  const [markdownView, setMarkdownView] = useState<"write" | "preview">("write");
  const singleStep = mode !== "all";

  // --- 2. React Hook Form Setup ---
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors },
  } = useForm<EventFormData>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      title: event?.title ?? "",
      shortDescription: event?.shortDescription ?? "",
      description: event?.description ?? "",
      type: (event?.type as EventFormData["type"]) ?? "WORKSHOP",
      status: (event?.status as EventFormData["status"]) ?? "DRAFT",
      committeeId: event?.committeeId ?? "",
    },
  });

  const formValues = watch();

  useEffect(() => {
    if (event) return;

    const request = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/committees");
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Unable to load committees.");
        const activeCommittees = (data.data ?? []).filter((committee: Committee) => committee.status === "ACTIVE");
        setCommittees(activeCommittees);
        if (activeCommittees.length > 0 && !event) {
          setValue("committeeId", activeCommittees[0].committeeId);
        }
      } catch (committeeError) {
        setServerError(committeeError instanceof Error ? committeeError.message : "Unable to load committees.");
      } finally {
        setLoadingCommittees(false);
      }
    }, 0);

    return () => window.clearTimeout(request);
  }, [event, setValue]);

  if (!isOpen) return null;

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

  const cancelCrop = () => {
    if (cropSource) URL.revokeObjectURL(cropSource);
    setCropTarget(null);
    setCropSource("");
    setCroppedAreaPixels(null);
  };

  const applyCrop = async () => {
    if (!cropTarget || !cropSource || !croppedAreaPixels) return;
    try {
      // Reusable getCroppedImg use করা হলো (2.2:1 Ratio অনুযায়ী 1100x500 resolution)
      const file = await getCroppedImg(
        cropSource,
        croppedAreaPixels,
        1100, // outputWidth
        500,  // outputHeight (2.2:1 ratio)
        `${cropTarget}-banner.jpg`
      );

      const preview = URL.createObjectURL(file);
      if (cropTarget === "card") {
        setCardBannerFile(file);
        setCardBannerPreview(preview);
      } else {
        setDetailBannerFile(file);
        setDetailBannerPreview(preview);
      }
      cancelCrop();
    } catch (cropError) {
      setServerError(cropError instanceof Error ? cropError.message : "Unable to crop the image.");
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

  const goToDescription = async () => {
    const isStep1Valid = await trigger(["title", "shortDescription", "committeeId"]);
    if (!isStep1Valid) return;
    
    setServerError(null);
    setStep(2);
  };

  const uploadBanner = async (file: File | null, existingUrl?: string | null) => {
    if (!file) return existingUrl || null;
    const body = new FormData();
    body.append("file", file);
    const response = await fetch("/api/uploads", { method: "POST", body });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Unable to upload banner.");
    return data.data.url as string;
  };

  const onSubmit = async (data: EventFormData) => {
    setLoading(true);
    setServerError(null);
    try {
      const [cardBannerUrl, detailBannerUrl] = await Promise.all([
        uploadBanner(cardBannerFile, event?.cardBannerUrl),
        uploadBanner(detailBannerFile, event?.detailBannerUrl),
      ]);

      const payload = {
        ...data,
        cardBannerUrl,
        detailBannerUrl,
      };

      const response = await fetch(event ? `/api/events/${event.eventId}` : "/api/events", {
        method: event ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to save event.");
      
      onSaved();
      onClose();
    } catch (submitError) {
      setServerError(submitError instanceof Error ? submitError.message : "Unable to save event.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border bg-(--card-bg) p-5 shadow-2xl sm:p-7" style={{ borderColor: "var(--btn-secondary-border)" }}>
        <div className="flex items-start justify-between border-b pb-4" style={{ borderColor: "var(--btn-secondary-border)" }}>
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-(--text-secondary)">{singleStep ? "Update" : `Step ${step} of 2`}</p>
            <h2 className="text-xl font-bold text-(--text-primary)">{event ? "Update event" : "Create event"}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close event form" className="rounded-xl p-2 text-(--text-secondary) transition hover:bg-(--stat-card-bg) hover:text-(--text-primary)"><X size={18} /></button>
        </div>

        {!singleStep && (
          <div className="mt-4 flex gap-2">
            <div className={`h-1.5 flex-1 rounded-full ${step >= 1 ? "bg-(--btn-primary-bg)" : "bg-(--stat-card-bg)"}`} />
            <div className={`h-1.5 flex-1 rounded-full ${step >= 2 ? "bg-(--btn-primary-bg)" : "bg-(--stat-card-bg)"}`} />
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          {serverError && <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs font-medium text-red-700">{serverError}</div>}

          {step === 1 ? (
            <>
              <div className={`${mode === "images" ? "hidden" : ""} grid gap-4 sm:grid-cols-2`}>
                <label className="sm:col-span-2 text-xs font-semibold text-(--text-primary)">
                  Event title
                  <input {...register("title")} placeholder="e.g. CSE Innovation Summit" className="event-input" />
                  {errors.title && <span className="mt-1 text-[11px] font-medium text-red-500">{errors.title.message}</span>}
                </label>

                <label className="sm:col-span-2 text-xs font-semibold text-(--text-primary)">
                  Short description <span className="font-normal text-(--text-secondary)">({formValues.shortDescription?.length || 0}/200)</span>
                  <input {...register("shortDescription")} placeholder="A concise event summary" className="event-input" />
                  {errors.shortDescription && <span className="mt-1 text-[11px] font-medium text-red-500">{errors.shortDescription.message}</span>}
                </label>

                <label className="text-xs font-semibold text-(--text-primary)">
                  Event type
                  <select {...register("type")} className="event-input">
                    {eventTypes.map((type) => (<option key={type} value={type}>{type}</option>))}
                  </select>
                </label>

                <label className="text-xs font-semibold text-(--text-primary)">
                  Status
                  <select {...register("status")} className="event-input">
                    {eventStatuses.map((status) => (<option key={status} value={status}>{status}</option>))}
                  </select>
                </label>

                <label className="text-xs font-semibold text-(--text-primary)">
                  Active committee
                  <select disabled={Boolean(event) || loadingCommittees} {...register("committeeId")} className="event-input">
                    <option value="">{loadingCommittees ? "Loading committees..." : "Select committee"}</option>
                    {committees.map((committee) => (<option key={committee.committeeId} value={committee.committeeId}>{committee.type} · {committee.year}</option>))}
                    {event && <option value={event.committeeId}>Current committee</option>}
                  </select>
                  {errors.committeeId && <span className="mt-1 text-[11px] font-medium text-red-500">{errors.committeeId.message}</span>}
                </label>
              </div>

              <div className={`${mode === "details" ? "hidden" : ""} grid gap-4 sm:grid-cols-2`}>
                <label className="block text-xs font-semibold text-(--text-primary)">
                  Card banner <span className="font-normal text-(--text-secondary)">(crop to 2.2:1, max 5 MB)</span>
                  <input type="file" accept="image/*" onChange={(e) => handleBannerChange(e.target.files?.[0], "card")} className="event-input file:mr-3 file:rounded-lg file:border-0 file:bg-(--stat-card-bg) file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-(--text-primary)" />
                </label>
                <label className="block text-xs font-semibold text-(--text-primary)">
                  Detail banner <span className="font-normal text-(--text-secondary)">(crop to 2.2:1, max 5 MB)</span>
                  <input type="file" accept="image/*" onChange={(e) => handleBannerChange(e.target.files?.[0], "detail")} className="event-input file:mr-3 file:rounded-lg file:border-0 file:bg-(--stat-card-bg) file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-(--text-primary)" />
                </label>
              </div>

              <div className={`${mode === "details" ? "hidden" : ""} grid gap-4 sm:grid-cols-2`}>
                {[{ label: "Card banner preview", preview: cardBannerPreview }, { label: "Detail banner preview", preview: detailBannerPreview }].map(({ label, preview }) =>
                  preview ? (
                    <div key={label} className="relative aspect-[2.2/1] overflow-hidden rounded-2xl border bg-(--stat-card-bg)" style={{ borderColor: "var(--btn-secondary-border)" }}>
                      <Image src={preview} alt={label} fill unoptimized sizes="(max-width: 640px) 100vw, 640px" className="object-cover" />
                      <div className="absolute bottom-0 left-0 right-0 bg-black/55 px-3 py-2 text-[11px] font-semibold text-white">{label}</div>
                    </div>
                  ) : (
                    <div key={label} className="flex aspect-[2.2/1] items-center gap-3 rounded-2xl border border-dashed p-5 text-xs text-(--text-secondary)" style={{ borderColor: "var(--btn-secondary-border)" }}>
                      <ImagePlus size={22} /> {label}
                    </div>
                  )
                )}
              </div>

              <div className="flex justify-end border-t pt-4" style={{ borderColor: "var(--btn-secondary-border)" }}>
                {singleStep ? (
                  <button disabled={loading} type="submit" className="flex items-center gap-2 rounded-xl bg-(--btn-primary-bg) px-5 py-2.5 text-xs font-bold text-(--btn-primary-text) disabled:opacity-60">
                    {loading && <Loader2 size={14} className="animate-spin" />}Save changes
                  </button>
                ) : (
                  <button type="button" onClick={goToDescription} className="rounded-xl bg-(--btn-primary-bg) px-5 py-2.5 text-xs font-bold text-(--btn-primary-text)">Next: description</button>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="rounded-2xl border p-4" style={{ borderColor: "var(--btn-secondary-border)", backgroundColor: "var(--stat-card-bg)" }}>
                <p className="text-xs font-bold text-(--text-primary)">{formValues.title}</p>
                <p className="mt-1 text-xs text-(--text-secondary)">{formValues.type}</p>
              </div>

              <div className="rounded-2xl border" style={{ borderColor: "var(--btn-secondary-border)" }}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b p-2" style={{ borderColor: "var(--btn-secondary-border)", backgroundColor: "var(--stat-card-bg)" }}>
                  <div className="flex rounded-lg border p-0.5" style={{ borderColor: "var(--btn-secondary-border)" }}>
                    <button type="button" onClick={() => setMarkdownView("write")} className={`rounded-md px-3 py-1.5 text-xs font-semibold ${markdownView === "write" ? "bg-(--card-bg) text-(--text-primary) shadow-sm" : "text-(--text-secondary)"}`}>Write</button>
                    <button type="button" onClick={() => setMarkdownView("preview")} className={`rounded-md px-3 py-1.5 text-xs font-semibold ${markdownView === "preview" ? "bg-(--card-bg) text-(--text-primary) shadow-sm" : "text-(--text-secondary)"}`}>Preview</button>
                  </div>
                  {markdownView === "write" && (
                    <label className="cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold text-(--text-secondary) transition hover:bg-(--card-bg)" style={{ borderColor: "var(--btn-secondary-border)" }}>
                      Import .md
                      <input type="file" accept=".md,.markdown,text/markdown" onChange={(e) => handleMarkdownFile(e.target.files?.[0])} className="hidden" />
                    </label>
                  )}
                </div>

                {markdownView === "write" ? (
                  <label className="block p-3 text-xs font-semibold text-(--text-primary)">
                    <span className="sr-only">Markdown description</span>
                    <textarea {...register("description")} rows={15} placeholder="# Event overview\n\nWrite the full event brief in Markdown..." className="min-h-72 w-full resize-y border-0 bg-transparent p-0 text-sm leading-7 text-(--text-primary) outline-none" />
                    {errors.description && <span className="mt-1 text-[11px] font-medium text-red-500">{errors.description.message}</span>}
                  </label>
                ) : (
                  <div className="event-markdown min-h-72 p-5">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{formValues.description || "_Your Markdown preview will appear here._"}</ReactMarkdown>
                  </div>
                )}
              </div>

              <div className="flex justify-between border-t pt-4" style={{ borderColor: "var(--btn-secondary-border)" }}>
                <button type="button" onClick={() => { setServerError(null); setStep(1); }} className="rounded-xl border px-4 py-2.5 text-xs font-semibold text-(--text-primary)" style={{ borderColor: "var(--btn-secondary-border)" }}>Back</button>
                <button disabled={loading} type="submit" className="flex items-center gap-2 rounded-xl bg-(--btn-primary-bg) px-5 py-2.5 text-xs font-bold text-(--btn-primary-text) disabled:opacity-60">
                  {loading && <Loader2 size={14} className="animate-spin" />}
                  {loading ? "Creating event..." : event ? "Save changes" : "Create event"}
                </button>
              </div>
            </>
          )}
        </form>
      </div>

      {cropTarget && cropSource && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border bg-(--card-bg) p-5 shadow-2xl" style={{ borderColor: "var(--btn-secondary-border)" }}>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-(--text-primary)">{cropTarget === "card" ? "Crop card banner" : "Crop detail banner"}</h3>
                <p className="mt-1 text-xs text-(--text-secondary)">Drag the image and adjust zoom to fit the frame.</p>
              </div>
              <button type="button" onClick={cancelCrop} aria-label="Close crop editor" className="rounded-xl p-2 text-(--text-secondary) hover:bg-(--stat-card-bg)"><X size={18} /></button>
            </div>
            <div className="relative mx-auto w-full max-w-xl overflow-hidden rounded-xl bg-black" style={{ aspectRatio: "2.2 / 1" }}>
              <Cropper image={cropSource} crop={crop} zoom={zoom} aspect={2.2} onCropChange={setCrop} onZoomChange={setZoom} onCropComplete={(_, areaPixels) => setCroppedAreaPixels(areaPixels)} showGrid objectFit="contain" />
            </div>
            <label className="mt-5 block text-xs font-semibold text-(--text-primary)">
              Zoom
              <input aria-label="Image zoom" type="range" min={1} max={3} step={0.05} value={zoom} onChange={(event) => setZoom(Number(event.target.value))} className="mt-2 w-full accent-(--btn-primary-bg)" />
            </label>
            <div className="mt-5 flex justify-end gap-3">
              <button type="button" onClick={cancelCrop} className="rounded-xl border px-4 py-2.5 text-xs font-semibold text-(--text-primary)" style={{ borderColor: "var(--btn-secondary-border)" }}>Cancel</button>
              <button type="button" onClick={applyCrop} disabled={!croppedAreaPixels} className="rounded-xl bg-(--btn-primary-bg) px-4 py-2.5 text-xs font-bold text-(--btn-primary-text) disabled:opacity-50">Use cropped image</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}