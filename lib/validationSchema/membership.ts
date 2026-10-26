import { z } from "zod";

// Step 1: Send OTP Validation Schema
export const sendOtpSchema = z.object({
  email: z
    .string()
    .min(1, "Email address is required")
    .email("Please enter a valid email address")
    .transform((val) => val.trim().toLowerCase()),
});

// Step 2: Verify OTP Validation Schema
export const verifyOtpSchema = z.object({
  email: z
    .string()
    .min(1, "Email address is required")
    .email("Please enter a valid email address")
    .transform((val) => val.trim().toLowerCase()),
  otp: z
    .string()
    .min(1, "OTP is required")
    .length(6, "OTP code must be exactly 6 digits")
    .regex(/^\d+$/, "OTP must contain numbers only")
    .transform((val) => val.trim()),
});

// Step 3: Complete Registration Schema
export const membershipRegistrationSchema = z.object({
  email: z
    .string()
    .min(1, "Email address is required")
    .email("Please enter a valid email address")
    .transform((val) => val.trim().toLowerCase()),
  userId: z
    .string()
    .min(1, "User ID / Student ID is required")
    .min(3, "Student ID must be at least 3 characters long")
    .transform((val) => val.trim()),
  name: z
    .string()
    .min(1, "Full name is required")
    .min(3, "Full name must be at least 3 characters long")
    .transform((val) => val.trim()),
  session: z
    .string()
    .min(1, "Academic session is required")
    .regex(
      /^\d{4}-\d{2}$/,
      "Invalid session format. Use structure like '2022-23'"
    )
    .transform((val) => val.trim()),
});

// Combined schema for full client-side validation if needed
export const membershipSchema = membershipRegistrationSchema;

// Export Types for TypeScript safety
export type SendOtpInput = z.infer<typeof sendOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type MembershipRegistrationInput = z.infer<
  typeof membershipRegistrationSchema
>;