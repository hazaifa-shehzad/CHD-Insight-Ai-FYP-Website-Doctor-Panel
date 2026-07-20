import { z } from "zod";

import { contactInquiryTypes, contactRoles } from "@/features/contact/types/contact.types";

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your full name.")
    .max(80, "Name must be 80 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(160, "Email must be 160 characters or fewer."),
  organization: z
    .string()
    .trim()
    .max(120, "Organization must be 120 characters or fewer."),
  role: z.union([z.enum(contactRoles), z.literal("")]).refine((value) => value !== "", {
    message: "Select your role.",
  }),
  inquiryType: z
    .union([z.enum(contactInquiryTypes), z.literal("")])
    .refine((value) => value !== "", {
      message: "Select an enquiry type.",
    }),
  subject: z
    .string()
    .trim()
    .min(5, "Subject must contain at least 5 characters.")
    .max(120, "Subject must be 120 characters or fewer."),
  message: z
    .string()
    .trim()
    .min(30, "Message must contain at least 30 characters.")
    .max(2000, "Message must be 2,000 characters or fewer."),
  consent: z.boolean().refine((value) => value, {
    message: "Confirm that the message does not contain confidential patient information.",
  }),
});
