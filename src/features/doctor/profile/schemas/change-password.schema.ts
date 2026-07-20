import { z } from "zod";

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: z.string().min(10, "New password must contain at least 10 characters.").max(128, "New password must be 128 characters or fewer.").regex(/[A-Z]/, "Include at least one uppercase letter.").regex(/[a-z]/, "Include at least one lowercase letter.").regex(/\d/, "Include at least one number."),
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((values) => values.newPassword !== values.currentPassword, { path: ["newPassword"], message: "New password must be different from the current password." })
  .refine((values) => values.newPassword === values.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match." });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
