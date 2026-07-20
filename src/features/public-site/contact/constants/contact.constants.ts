import type { ContactChannel, ContactFormValues, UniversityDetail } from "@/features/contact/types/contact.types";

export const CONTACT_PAGE_CONTENT = {
  eyebrow: "Contact the project team",
  title: "Start a focused conversation about CHD Insight AI",
  description:
    "Use the secure enquiry form for research, clinical, academic, or technical questions. Please do not include patient-identifying or confidential medical information.",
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
    icon: "message",
  },
  {
    title: "Research collaboration",
    description: "Dataset, methodology, evaluation, publication, or reproducibility discussions.",
    action: "Choose Research collaboration",
    icon: "research",
  },
  {
    title: "Clinical collaboration",
    description: "Specialist review, workflow feedback, validation, or responsible deployment research.",
    action: "Choose Clinical collaboration",
    icon: "clinical",
  },
  {
    title: "Expected response window",
    description: "Urgent clinical questions must be directed to an appropriate healthcare service.",
    action: "Two to three working days",
    icon: "clock",
  },
] satisfies readonly ContactChannel[];

export const UNIVERSITY_DETAILS = [
  { label: "Institution", value: "Iqra University, Islamabad H-9 Campus" },
  { label: "Programme", value: "BS Software Engineering" },
  { label: "Project", value: "Final Year Research and Development Project" },
  { label: "Focus", value: "Prenatal congenital heart disease decision support research" },
] satisfies readonly UniversityDetail[];
