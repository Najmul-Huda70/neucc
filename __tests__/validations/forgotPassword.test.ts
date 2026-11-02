// __tests__/validations/forgotPassword.test.ts
import { describe, it, expect } from "vitest";
import {
  forgotPasswordSendOtpSchema,
  forgotPasswordVerifyOtpFormSchema,
  forgotPasswordVerifyOtpSchema,
  resetPasswordFormSchema,
  resetPasswordSchema,
} from "@/lib/validationSchema";

describe("Forgot Password Validation Schemas", () => {
  // ─────────────────────────────────────────────
  // 1. Step 1: Send OTP Schema
  // ─────────────────────────────────────────────
  describe("forgotPasswordSendOtpSchema", () => {
    describe("Valid Inputs", () => {
      it("should pass with a valid User ID", () => {
        const input = { identifier: "202204000" };
        const result = forgotPasswordSendOtpSchema.safeParse(input);

        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.identifier).toBe("202204000");
        }
      });

      it("should pass with a valid email address", () => {
        const input = { identifier: "member@neu.ac.bd" };
        const result = forgotPasswordSendOtpSchema.safeParse(input);

        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.identifier).toBe("member@neu.ac.bd");
        }
      });

      it("should trim surrounding whitespace from identifier", () => {
        const input = { identifier: "   202204000   " };
        const result = forgotPasswordSendOtpSchema.safeParse(input);

        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.identifier).toBe("202204000");
        }
      });
    });

    describe("Invalid Inputs", () => {
      it("should fail when identifier is an empty string", () => {
        const input = { identifier: "" };
        const result = forgotPasswordSendOtpSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("User ID or Email is required");
        }
      });

      it("should fail when identifier contains only spaces", () => {
        const input = { identifier: "     " };
        const result = forgotPasswordSendOtpSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("User ID or Email is required");
        }
      });

      it("should fail when identifier is fewer than 3 characters", () => {
        const input = { identifier: "ab" };
        const result = forgotPasswordSendOtpSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Identifier must be at least 3 characters long");
        }
      });
    });
  });

  // ─────────────────────────────────────────────
  // 2. Step 2: Verify OTP Schemas
  // ─────────────────────────────────────────────
  describe("forgotPasswordVerifyOtpFormSchema (Frontend)", () => {
    describe("Valid Inputs", () => {
      it("should pass with a valid 6-digit numeric OTP", () => {
        const input = { otp: "123456" };
        const result = forgotPasswordVerifyOtpFormSchema.safeParse(input);

        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.otp).toBe("123456");
        }
      });

      it("should trim whitespace around OTP", () => {
        const input = { otp: "  654321  " };
        const result = forgotPasswordVerifyOtpFormSchema.safeParse(input);

        expect(result.success).toBe(true);
        if (result.success) {
          expect(result.data.otp).toBe("654321");
        }
      });
    });

    describe("Invalid Inputs", () => {
      it("should fail when OTP is empty", () => {
        const input = { otp: "" };
        const result = forgotPasswordVerifyOtpFormSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("OTP is required");
        }
      });

      it("should fail when OTP is fewer than 6 digits", () => {
        const input = { otp: "12345" };
        const result = forgotPasswordVerifyOtpFormSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("OTP must be exactly 6 digits");
        }
      });

      it("should fail when OTP is more than 6 digits", () => {
        const input = { otp: "1234567" };
        const result = forgotPasswordVerifyOtpFormSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("OTP must be exactly 6 digits");
        }
      });

      it("should fail when OTP contains non-digit characters", () => {
        const input = { otp: "12345a" };
        const result = forgotPasswordVerifyOtpFormSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("OTP must contain only digits");
        }
      });
    });
  });

  describe("forgotPasswordVerifyOtpSchema (Backend API)", () => {
    it("should pass with valid userId and 6-digit OTP", () => {
      const input = { userId: "202204000", otp: "654321" };
      const result = forgotPasswordVerifyOtpSchema.safeParse(input);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.userId).toBe("202204000");
        expect(result.data.otp).toBe("654321");
      }
    });

    it("should fail when userId is missing", () => {
      const input = { userId: "", otp: "654321" };
      const result = forgotPasswordVerifyOtpSchema.safeParse(input);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("User ID is required");
      }
    });
  });

  // ─────────────────────────────────────────────
  // 3. Step 3: Reset Password Schemas
  // ─────────────────────────────────────────────
  describe("resetPasswordFormSchema (Frontend)", () => {
    describe("Valid Inputs", () => {
      it("should pass with a strong password and matching confirmation", () => {
        const input = {
          newPassword: "StrongPassword@123",
          confirmPassword: "StrongPassword@123",
        };
        const result = resetPasswordFormSchema.safeParse(input);

        expect(result.success).toBe(true);
      });
    });

    describe("Invalid Inputs", () => {
      it("should fail when password is fewer than 8 characters", () => {
        const input = {
          newPassword: "Pass@1",
          confirmPassword: "Pass@1",
        };
        const result = resetPasswordFormSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Password must be at least 8 characters long.");
        }
      });

      it("should fail when password lacks an uppercase letter", () => {
        const input = {
          newPassword: "password@123",
          confirmPassword: "password@123",
        };
        const result = resetPasswordFormSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Password must contain at least one uppercase letter.");
        }
      });

      it("should fail when password lacks a lowercase letter", () => {
        const input = {
          newPassword: "PASSWORD@123",
          confirmPassword: "PASSWORD@123",
        };
        const result = resetPasswordFormSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Password must contain at least one lowercase letter.");
        }
      });

      it("should fail when password lacks a number", () => {
        const input = {
          newPassword: "Password@XYZ",
          confirmPassword: "Password@XYZ",
        };
        const result = resetPasswordFormSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Password must contain at least one number.");
        }
      });

      it("should fail when password lacks a special character", () => {
        const input = {
          newPassword: "Password1234",
          confirmPassword: "Password1234",
        };
        const result = resetPasswordFormSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Password must contain at least one special character.");
        }
      });

      it("should fail when passwords do not match", () => {
        const input = {
          newPassword: "StrongPassword@123",
          confirmPassword: "DifferentPassword@123",
        };
        const result = resetPasswordFormSchema.safeParse(input);

        expect(result.success).toBe(false);
        if (!result.success) {
          expect(result.error.issues[0].message).toBe("Passwords do not match.");
        }
      });
    });
  });

  describe("resetPasswordSchema (Backend API)", () => {
    it("should pass with valid userId, otp, and strong newPassword", () => {
      const input = {
        userId: "202204000",
        otp: "123456",
        newPassword: "StrongPassword@123",
      };
      const result = resetPasswordSchema.safeParse(input);

      expect(result.success).toBe(true);
    });

    it("should pass when confirmPassword is provided and matches", () => {
      const input = {
        userId: "202204000",
        otp: "123456",
        newPassword: "StrongPassword@123",
        confirmPassword: "StrongPassword@123",
      };
      const result = resetPasswordSchema.safeParse(input);

      expect(result.success).toBe(true);
    });

    it("should fail when confirmPassword is provided but does not match", () => {
      const input = {
        userId: "202204000",
        otp: "123456",
        newPassword: "StrongPassword@123",
        confirmPassword: "MismatchPassword@123",
      };
      const result = resetPasswordSchema.safeParse(input);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("Passwords do not match.");
      }
    });

    it("should fail when userId or OTP is missing", () => {
      const input = {
        userId: "",
        otp: "",
        newPassword: "StrongPassword@123",
      };
      const result = resetPasswordSchema.safeParse(input);

      expect(result.success).toBe(false);
    });
  });
});

