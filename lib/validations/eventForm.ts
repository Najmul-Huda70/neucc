import { z } from "zod";

export const eventFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
  shortDescription: z.string().min(1, "Short description is required").max(200, "Must be 200 characters or fewer"),
  description: z.string().min(1, "Description is required"),
  type: z.enum(["WORKSHOP", "SEMINAR", "CONFERENCE", "CONTEST", "ELECTION", "OTHER"]),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  // ⚡ Start Date এখন রিকোয়ার্ড
  startDate: z.string().min(1, "Start date and time is required"),
  endDate: z.string().optional().nullable(),
  committeeId: z.string().min(1, "Committee is required"),
  cardBannerUrl: z.string().optional().nullable(),
  detailBannerUrl: z.string().optional().nullable(),
});

export type EventFormData = z.infer<typeof eventFormSchema>;