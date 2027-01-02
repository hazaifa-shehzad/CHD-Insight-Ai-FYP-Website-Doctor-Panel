import {z} from "zod";
import {newPasswordSchema} from "@/auth/schemas/reset-password.schema";

export const changePasswordSchema=z.object({
 currentPassword:z.string().min(1,"Current password is required.").max(128,"Current password is longer than allowed."),
 newPassword:newPasswordSchema,
 confirmPassword:z.string().min(1,"Confirm your new password."),
}).refine(values=>values.newPassword===values.confirmPassword,{path:["confirmPassword"],message:"Passwords do not match."});
export type ChangePasswordFormValues=z.infer<typeof changePasswordSchema>;
