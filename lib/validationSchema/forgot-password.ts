// lib/validationSchema/forgot-password.ts
import { z } from "zod";
import { strongPasswordSchema } from "./common";

/**
 * Step 1: Send OTP Validation Schema
 * Validates the identifier (User ID or Email) provided by the user.
 */
export const forgotPasswordSendOtpSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, "User ID or Email is required")
    .min(3, "Identifier must be at least 3 characters long"),
});

export type ForgotPasswordSendOtpInput = z.infer<typeof forgotPasswordSendOtpSchema>;

/**
 * Step 2: Verify OTP Form Validation Schema (Frontend)
 * Validates the 6-digit OTP code entered in the form.
 */
export const forgotPasswordVerifyOtpFormSchema = z.object({
  otp: z
    .string()
    .trim()
    .min(1, "OTP is required")
    .length(6, "OTP must be exactly 6 digits")
    .regex(/^\d{6}$/, "OTP must contain only digits"),
});

export type ForgotPasswordVerifyOtpFormInput = z.infer<typeof forgotPasswordVerifyOtpFormSchema>;

/**
 * Step 2: Verify OTP API Validation Schema (Backend)
 * Validates both the User ID and the 6-digit OTP code.
 */
export const forgotPasswordVerifyOtpSchema = z.object({
  userId: z.string().trim().min(1, "User ID is required"),
  otp: z
    .string()
    .trim()
    .min(1, "OTP is required")
    .length(6, "OTP must be exactly 6 digits")
    .regex(/^\d{6}$/, "OTP must contain only digits"),
});

export type ForgotPasswordVerifyOtpInput = z.infer<typeof forgotPasswordVerifyOtpSchema>;

/**
 * Step 3: Reset Password Form Validation Schema (Frontend)
 * Validates the new password complexity and ensures confirmation matches.
 */
export const resetPasswordFormSchema = z
  .object({
    newPassword: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type ResetPasswordFormInput = z.infer<typeof resetPasswordFormSchema>;

/**
 * Step 3: Reset Password API Validation Schema (Backend)
 * Validates user ID, OTP, and the new password meeting all complexity requirements.
 */
export const resetPasswordSchema = z
  .object({
    userId: z.string().trim().min(1, "User ID is required"),
    otp: z
      .string()
      .trim()
      .min(1, "OTP is required")
      .length(6, "OTP must be exactly 6 digits")
      .regex(/^\d{6}$/, "OTP must contain only digits"),
    newPassword: strongPasswordSchema,
    confirmPassword: z.string().optional(),
  })
  .refine(
    (data) => !data.confirmPassword || data.newPassword === data.confirmPassword,
    {
      message: "Passwords do not match.",
      path: ["confirmPassword"],
    }
  );

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

// Aliases for clear semantic naming
export const forgotPasswordResetSchema = resetPasswordSchema;
export type ForgotPasswordResetInput = ResetPasswordInput;

