import { z } from "zod";

import { AUTH_VALIDATION } from "@/auth/constants/auth.constants";

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(1, "A valid reset token is required."),
    password: z
      .string()
      .min(
        AUTH_VALIDATION.resetPasswordMinLength,
        `Password must be at least ${AUTH_VALIDATION.resetPasswordMinLength} characters.`,
      )
      .max(
        AUTH_VALIDATION.resetPasswordMaxLength,
        "Password is longer than allowed.",
      )
      .regex(/[a-z]/, "Include at least one lowercase letter.")
      .regex(/[A-Z]/, "Include at least one uppercase letter.")
      .regex(/[0-9]/, "Include at least one number."),
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
