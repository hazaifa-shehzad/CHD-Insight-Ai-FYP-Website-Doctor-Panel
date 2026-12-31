import type { ContactChannel, ContactFormValues } from "@/features/contact/types/contact.types";

export const CONTACT_PAGE_CONTENT = {
  title: "Talk to us about CHD Insight AI",
  description:
    "Use the enquiry form for research, clinical, academic, or technical questions. Please do not include patient-identifying or confidential medical information.",
  responseTime: "Most enquiries receive an initial response within two to three working days.",
} as const;

export const CONTACT_API_PATH = "/api/contact";

export const CONTACT_FORM_DEFAULT_VALUES: ContactFormValues = {
  name: "",
  email: "",
  organization: "",
  role: "",
  inquiryType: "",
  subject: "",
  message: "",
  consent: false,
};

export const CONTACT_CHANNELS = [
  {
    title: "General project enquiries",
    description: "Questions about the platform, public website, or project scope.",
    action: "Choose General enquiry in the form",
  },
  {
    title: "Research collaboration",
    description: "Dataset, methodology, evaluation, publication, or reproducibility discussions.",
    action: "Choose Research collaboration",
  },
  {
    title: "Clinical collaboration",
    description: "Specialist review, workflow feedback, validation, or responsible deployment research.",
    action: "Choose Clinical collaboration",
  },
  {
    title: "Urgent clinical questions",
    description: "These must be directed to an appropriate healthcare service.",
    action: "Do not use this form",
  },
] satisfies readonly ContactChannel[];
