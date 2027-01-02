import {z} from "zod";
import {AUTH_VALIDATION} from "@/auth/constants/auth.constants";

export const newPasswordSchema=z.string()
 .min(AUTH_VALIDATION.resetPasswordMinLength,"Password must be at least 12 characters.")
 .max(AUTH_VALIDATION.resetPasswordMaxLength,"Password must be 128 characters or fewer.");

export const resetPasswordSchema=z.object({
 token:z.string().trim().min(1).max(2048),
 password:newPasswordSchema,
 confirmPassword:z.string().min(1,"Confirm your new password."),
}).refine(values=>values.password===values.confirmPassword,{message:"Passwords do not match.",path:["confirmPassword"]});
export type ResetPasswordFormValues=z.infer<typeof resetPasswordSchema>;
