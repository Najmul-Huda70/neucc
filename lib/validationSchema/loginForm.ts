// lib/validationSchema/loginForm.ts
import { z } from "zod";

export const loginSchema = z
  .object({
    userId: z.string().trim().min(1, "User ID is required"),
    password: z.string().min(1, "Password is required"),

    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters long.")
      .regex(/[A-Z]/, "New password must contain at least one capital letter.")
      .regex(/[a-z]/, "New password must contain at least one small letter.")
      .regex(/[0-9]/, "New password must contain at least one number.")
      .regex(/[^A-Za-z0-9]/, "New password must contain at least one special character.")
      .optional()
      .or(z.literal("")),

    confirmPassword: z.string().optional().or(z.literal("")),

    rememberMe: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    const hasNewPassword = Boolean(data.newPassword && data.newPassword.length > 0);
    const hasConfirmPassword = Boolean(data.confirmPassword && data.confirmPassword.length > 0);

    if (hasNewPassword) {
      if (!hasConfirmPassword) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Please confirm your new password.",
          path: ["confirmPassword"],
        });
      } else if (data.newPassword !== data.confirmPassword) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "New passwords do not match.",
          path: ["confirmPassword"],
        });
      }

      if (data.newPassword === data.password) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "New password cannot be the same as your current password.",
          path: ["newPassword"],
        });
      }
    }
  });

export type LoginInput = z.infer<typeof loginSchema>;