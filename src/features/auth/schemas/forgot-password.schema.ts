import { z } from "zod";

import { AUTH_VALIDATION } from "@/auth/constants/auth.constants";

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .email("Enter a valid email address.")
    .max(
      AUTH_VALIDATION.emailMaxLength,
      "Email address is longer than allowed.",
    )
    .transform((value) => value.toLowerCase()),
});

export type ForgotPasswordFormValues = z.infer<
  typeof forgotPasswordSchema
>;
