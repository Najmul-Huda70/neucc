import { describe, it, expect } from "vitest";
import { eventFormSchema } from "@/lib/validationSchema/eventForm";

describe("Event Form Validation Tests", () => {
  it("should successfully validate correct event input data", () => {
    const validData = {
      title: "NEUCC Programming Workshop 2026",
      shortDescription: "Learn advanced algorithms and data structures.",
      description: "This is a detailed markdown content explaining the workshop schedule and topics.",
      committeeId: "cm_test_committee_id_123",
      type: "WORKSHOP",
      status: "DRAFT",
      startDate: "2026-07-10T10:00",
      endDate: "2026-07-10T14:00",
    };

    const result = eventFormSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it("should fail validation if mandatory title is missing", () => {
    const invalidData = {
      shortDescription: "Short description here.",
      description: "Detailed description here.",
      committeeId: "cm_test_committee_id_123",
      type: "WORKSHOP",
      startDate: "2026-07-10T10:00",
    };

    const result = eventFormSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it("should fail validation if mandatory startDate is missing", () => {
    const invalidData = {
      title: "Event Without Date",
      shortDescription: "Short description here.",
      description: "Detailed description here.",
      committeeId: "cm_test_committee_id_123",
      type: "SEMINAR",
    };

    const result = eventFormSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it("should fail validation if shortDescription exceeds 200 characters limit", () => {
    const invalidData = {
      title: "Test Event",
      shortDescription: "A".repeat(201), // 201 characters long
      description: "Detailed description here.",
      committeeId: "cm_test_committee_id_123",
      type: "CONTEST",
      startDate: "2026-07-10T10:00",
    };

    const result = eventFormSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});