import {
  sendOtpSchema,
  verifyOtpSchema,
  membershipRegistrationSchema,
} from "@/lib/validationSchema/membership";
import { describe, it, expect } from "vitest";

describe("Membership Form Validation Schemas", () => {
  describe("Step 1: Send OTP Schema", () => {
    it("should pass with valid email", () => {
      const result = sendOtpSchema.safeParse({ email: "student@neu.ac.bd" });
      expect(result.success).toBe(true);
    });

    it("should fail with invalid email format", () => {
      const result = sendOtpSchema.safeParse({ email: "invalid-email" });
      expect(result.success).toBe(false);
    });
  });

  describe("Step 2: Verify OTP Schema", () => {
    it("should pass with valid 6-digit OTP", () => {
      const result = verifyOtpSchema.safeParse({
        email: "student@neu.ac.bd",
        otp: "123456",
      });
      expect(result.success).toBe(true);
    });

    it("should fail when OTP is not 6 digits", () => {
      const result = verifyOtpSchema.safeParse({
        email: "student@neu.ac.bd",
        otp: "123",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("Step 3: Membership Registration Schema", () => {
    it("should pass with valid payload", () => {
      const input = {
        email: "student@neu.ac.bd",
        userId: "20221001",
        name: "Najmul Huda",
        session: "2022-23",
      };
      const result = membershipRegistrationSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it("should fail with invalid session format", () => {
      const input = {
        email: "student@neu.ac.bd",
        userId: "20221001",
        name: "Najmul Huda",
        session: "2022-2023", // invalid format (should be YYYY-YY)
      };
      const result = membershipRegistrationSchema.safeParse(input);
      expect(result.success).toBe(false);
    });
  });
});