import { z } from "zod";

export const loginSchema = z.object({
  userId: z.string().trim().min(1, "User ID is required"),
  password: z.string().min(1, "Password is required"),
  
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 digits long.")
    .regex(/[A-Z]/, "New password must contain at least one capital letter.")
    .regex(/[a-z]/, "New password must contain at least one small letter.")
    .regex(/[0-9]/, "New password must contain at least one number.")
    .regex(/[^A-Za-z0-9]/, "New password must contain at least one extra character.")
    .optional(),
  confirmPassword: z.string().optional(),
  
  rememberMe: z.boolean().optional(),
});
export type LoginInput = z.infer<typeof loginSchema>;