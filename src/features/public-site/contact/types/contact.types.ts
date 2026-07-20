export const contactInquiryTypes = [
  "Research collaboration",
  "Clinical collaboration",
  "Technical enquiry",
  "Academic supervision",
  "General enquiry",
] as const;

export type ContactInquiryType = (typeof contactInquiryTypes)[number];

export const contactRoles = [
  "Clinician",
  "Researcher",
  "Academic",
  "Engineer",
  "Student",
  "Other",
] as const;

export type ContactRole = (typeof contactRoles)[number];

export interface ContactFormValues {
  readonly name: string;
  readonly email: string;
  readonly organization: string;
  readonly role: ContactRole | "";
  readonly inquiryType: ContactInquiryType | "";
  readonly subject: string;
  readonly message: string;
  readonly consent: boolean;
}

export type ContactSubmissionPayload = ContactFormValues;

export interface ContactSubmissionResponse {
  readonly referenceId: string;
  readonly submittedAt: string;
  readonly delivery: "api" | "local";
  readonly message: string;
}

export interface ContactChannel {
  readonly title: string;
  readonly description: string;
  readonly action: string;
  readonly icon: "message" | "research" | "clinical" | "clock";
}

export interface UniversityDetail {
  readonly label: string;
  readonly value: string;
}
