// lib/validationSchema/loginForm.ts
import { z } from "zod";
import { strongPasswordSchema } from "./common";

export const loginSchema = z
  .object({
    userId: z.string().trim().min(1, "User ID is required"),
    password: z.string().min(1, "Password is required"),

    newPassword: strongPasswordSchema.optional().or(z.literal("")),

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