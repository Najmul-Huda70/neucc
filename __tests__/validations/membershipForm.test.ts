// __tests__/validations/membershipForm.test.ts
import { describe, it, expect } from "vitest";
import {
  sendOtpSchema,
  verifyOtpSchema,
  membershipRegistrationSchema,
  membershipSchema,
} from "@/lib/validationSchema";

describe("Membership Form Validation Schemas", () => {
  // ─────────────────────────────────────────────
  // 1. Step 1: Send OTP Schema
  // ─────────────────────────────────────────────
  describe("Step 1: sendOtpSchema", () => {
    describe("Valid Inputs", () => {
      it("should pass with a valid email address", () => {
        const input = { email: "student@neu.ac.bd" };
        const result = sendOtpSchema.safeParse(input);

        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.email).toBe("student@neu.ac.bd");
        }
      });

      it("should automatically trim and convert email to lowercase", () => {
        const input = { email: "  STUDENT@NEU.AC.BD  " };
        const result = sendOtpSchema.safeParse(input);

        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.email).toBe("student@neu.ac.bd");
        }
      });
    });

    describe("Invalid Inputs", () => {
      it("should fail when email is an empty string", () => {
        const input = { email: "" };
        const result = sendOtpSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Email address is required");
        }
      });

      it("should fail with invalid email format", () => {
        const input = { email: "invalid-email-format" };
        const result = sendOtpSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Please enter a valid email address");
        }
      });

      it("should fail when email contains only whitespace", () => {
        const input = { email: "   " };
        const result = sendOtpSchema.safeParse(input);

        expect(result.success).toBe(false);
      });
    });
  });

  // ─────────────────────────────────────────────
  // 2. Step 2: Verify OTP Schema
  // ─────────────────────────────────────────────
  describe("Step 2: verifyOtpSchema", () => {
    describe("Valid Inputs", () => {
      it("should pass with a valid email and 6-digit numeric OTP", () => {
        const input = {
          email: "student@neu.ac.bd",
          otp: "123456",
        };
        const result = verifyOtpSchema.safeParse(input);

        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.email).toBe("student@neu.ac.bd");
          expect(result.data.otp).toBe("123456");
        }
      });

      it("should trim surrounding whitespace from OTP and normalize email", () => {
        const input = {
          email: "  Student@neu.ac.bd  ",
          otp: "  654321  ",
        };
        const result = verifyOtpSchema.safeParse(input);

        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.email).toBe("student@neu.ac.bd");
          expect(result.data.otp).toBe("654321");
        }
      });
    });

    describe("Invalid Inputs", () => {
      it("should fail when OTP is an empty string", () => {
        const input = {
          email: "student@neu.ac.bd",
          otp: "",
        };
        const result = verifyOtpSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("OTP is required");
        }
      });

      it("should fail when OTP is fewer than 6 digits", () => {
        const input = {
          email: "student@neu.ac.bd",
          otp: "123",
        };
        const result = verifyOtpSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("OTP code must be exactly 6 digits");
        }
      });

      it("should fail when OTP is more than 6 digits", () => {
        const input = {
          email: "student@neu.ac.bd",
          otp: "1234567",
        };
        const result = verifyOtpSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("OTP code must be exactly 6 digits");
        }
      });

      it("should fail when OTP contains non-digit characters", () => {
        const input = {
          email: "student@neu.ac.bd",
          otp: "12345a",
        };
        const result = verifyOtpSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("OTP must contain numbers only");
        }
      });

      it("should fail when email is invalid", () => {
        const input = {
          email: "invalid-email",
          otp: "123456",
        };
        const result = verifyOtpSchema.safeParse(input);

        expect(result.success).toBe(false);
      });
    });
  });

  // ─────────────────────────────────────────────
  // 3. Step 3: Membership Registration Schema
  // ─────────────────────────────────────────────
  describe("Step 3: membershipRegistrationSchema", () => {
    describe("Valid Inputs", () => {
      it("should pass with a valid registration payload", () => {
        const input = {
          email: "student@neu.ac.bd",
          userId: "20221001",
          name: "Najmul Huda",
          session: "2022-23",
        };
        const result = membershipRegistrationSchema.safeParse(input);

        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.email).toBe("student@neu.ac.bd");
          expect(result.data.userId).toBe("20221001");
          expect(result.data.name).toBe("Najmul Huda");
          expect(result.data.session).toBe("2022-23");
        }
      });

      it("should trim strings and normalize email to lowercase", () => {
        const input = {
          email: "  STUDENT@NEU.AC.BD  ",
          userId: "  20221001  ",
          name: "  Najmul Huda  ",
          session: "  2022-23  ",
        };
        const result = membershipRegistrationSchema.safeParse(input);

        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.email).toBe("student@neu.ac.bd");
          expect(result.data.userId).toBe("20221001");
          expect(result.data.name).toBe("Najmul Huda");
          expect(result.data.session).toBe("2022-23");
        }
      });

      it("should also pass through the combined membershipSchema alias", () => {
        const input = {
          email: "student@neu.ac.bd",
          userId: "20221001",
          name: "Najmul Huda",
          session: "2022-23",
        };
        const result = membershipSchema.safeParse(input);

        expect(result.success).toBe(true);
      });
    });

    describe("Invalid Inputs", () => {
      it("should fail when student ID (userId) is fewer than 3 characters", () => {
        const input = {
          email: "student@neu.ac.bd",
          userId: "12",
          name: "Najmul Huda",
          session: "2022-23",
        };
        const result = membershipRegistrationSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Student ID must be at least 3 characters long");
        }
      });

      it("should fail when name is fewer than 3 characters", () => {
        const input = {
          email: "student@neu.ac.bd",
          userId: "20221001",
          name: "Al",
          session: "2022-23",
        };
        const result = membershipRegistrationSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Full name must be at least 3 characters long");
        }
      });

      it("should fail with invalid session format (e.g. 2022-2023 instead of 2022-23)", () => {
        const input = {
          email: "student@neu.ac.bd",
          userId: "20221001",
          name: "Najmul Huda",
          session: "2022-2023",
        };
        const result = membershipRegistrationSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Invalid session format. Use structure like '2022-23'");
        }
      });

      it("should fail when session format does not match regex", () => {
        const invalidSessions = ["2022", "22-23", "2022/23", "session-1"];
        invalidSessions.forEach((session) => {
          const input = {
            email: "student@neu.ac.bd",
            userId: "20221001",
            name: "Najmul Huda",
            session,
          };
          const result = membershipRegistrationSchema.safeParse(input);
          expect(result.success).toBe(false);
        });
      });

      it("should fail when required fields are empty", () => {
        const input = {
          email: "",
          userId: "",
          name: "",
          session: "",
        };
        const result = membershipRegistrationSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues.length).toBeGreaterThanOrEqual(4);
        }
      });
    });
  });
});
