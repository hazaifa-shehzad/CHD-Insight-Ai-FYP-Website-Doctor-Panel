import { z } from "zod";

import { AUTH_VALIDATION } from "@/auth/constants/auth.constants";

export const loginSchema = z.object({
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
  password: z
    .string()
    .min(1, "Password is required.")
    .max(
      AUTH_VALIDATION.loginPasswordMaxLength,
      "Password is longer than allowed.",
    ),
  rememberMe: z.boolean(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
