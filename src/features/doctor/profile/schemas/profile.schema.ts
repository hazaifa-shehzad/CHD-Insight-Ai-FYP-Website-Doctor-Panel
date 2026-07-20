import { z } from "zod";

const requiredText = (label: string, maxLength: number) =>
  z.string().trim().min(1, `${label} is required.`).max(maxLength, `${label} must be ${maxLength} characters or fewer.`);

export const profileSchema = z.object({
  firstName: requiredText("First name", 60),
  lastName: requiredText("Last name", 60),
  title: requiredText("Professional title", 80),
  specialization: requiredText("Specialization", 100),
  medicalLicenseNumber: requiredText("Medical license number", 80),
  institution: requiredText("Institution", 140),
  phoneNumber: z.string().trim().min(7, "Enter a valid phone number.").max(24, "Phone number must be 24 characters or fewer.").regex(/^[+()\-\s\d]+$/, "Phone number contains unsupported characters."),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
