import type {
  PrivacyNavigationItem,
  PrivacySectionContent,
} from "@/features/privacy/types/privacy.types";

export const privacyPageContent = {
  eyebrow: "Privacy information",
  title: "How CHD Insight AI approaches privacy and research data",
  description:
    "This page explains the intended privacy practices for the public website and research prototype. Institution-approved clinical deployments may require additional policies, agreements, and controls.",
  effectiveDate: "20 July 2026",
  importantNotice:
    "Do not submit patient names, medical record numbers, ultrasound files, reports, or other identifying health information through the public contact form.",
} as const;

export const privacySections = [
  {
    id: "privacy-scope",
    title: "Scope of this notice",
    summary: "Public website and research prototype",
    paragraphs: [
      "This notice applies to the CHD Insight AI public website, public contact form, and research demonstration interfaces operated by the project team.",
      "It does not replace the privacy notices, research consent documents, data sharing agreements, or clinical governance policies of a hospital, university, dataset provider, or future deployment partner.",
    ],
  },
  {
    id: "information-collected",
    title: "Information collected",
    summary: "Only information needed for the requested interaction",
    paragraphs: [
      "The public contact form may collect your name, email address, organization, professional role, enquiry category, subject, message, submission time, and a generated reference identifier.",
      "Basic technical records may also be produced by the hosting environment for security, reliability, and error investigation, such as approximate request time, browser information, and network logs.",
    ],
    items: [
      "No patient-identifying information is requested through the public website",
      "No medical diagnosis is created from a public contact submission",
      "Optional organization information can be left blank",
    ],
  },
  {
    id: "use-of-information",
    title: "How information is used",
    paragraphs: [
      "Contact information is used to understand and respond to your enquiry, coordinate an appropriate project discussion, protect the service from misuse, and maintain a limited communication record.",
      "Information submitted through the public website is not intended to be used for automated medical decision-making or model training.",
    ],
    items: [
      "Respond to research, clinical, academic, or technical enquiries",
      "Route a message to the relevant project team context",
      "Investigate delivery failures, abuse, or security incidents",
      "Improve the clarity and usability of public project information",
    ],
  },
  {
    id: "research-data",
    title: "Research and clinical data",
    summary: "Handled under separate governance",
    paragraphs: [
      "Ultrasound images and structured clinical variables used for CHD research are obtained and processed under the terms established by the dataset provider and the relevant academic research process.",
      "Research data should be stored in controlled workspaces with access restrictions, patient-level identifiers, versioned preprocessing outputs, and documented data handling responsibilities.",
    ],
    notice:
      "The public website is not an approved channel for uploading clinical datasets or individual patient cases.",
  },
  {
    id: "sharing",
    title: "Information sharing",
    paragraphs: [
      "Public enquiry information should be accessible only to project members or approved service providers who need it to operate the contact workflow, maintain the website, or respond to the message.",
      "Information may also be disclosed when required by applicable law, a valid institutional process, or to protect the security and integrity of the service.",
    ],
    items: [
      "Information is not intended to be sold",
      "Advertising profiles are not part of the project scope",
      "Research data sharing requires a separate approved process",
    ],
  },
  {
    id: "retention",
    title: "Retention and deletion",
    paragraphs: [
      "Public contact records should be retained only for as long as reasonably needed to manage the enquiry, maintain accountability, resolve disputes, or meet an applicable institutional requirement.",
      "Research datasets, derived features, model artefacts, and evaluation outputs may follow different retention rules defined by the dataset agreement, academic supervision, and future institutional governance.",
    ],
  },
  {
    id: "security",
    title: "Security approach",
    paragraphs: [
      "The project is designed to use access controls, least-privilege permissions, encrypted transport, secure configuration, dependency maintenance, audit-friendly logs, and environment separation where appropriate.",
      "No internet service can guarantee absolute security. Suspected exposure, misuse, or unauthorised access should be reported through the public contact route without including additional sensitive material.",
    ],
  },
  {
    id: "your-choices",
    title: "Your choices and requests",
    paragraphs: [
      "You may request information about a public contact submission, ask for correction, or request deletion where the project team can reasonably verify the request and no overriding legal or institutional obligation applies.",
      "Rights and response procedures can differ by jurisdiction and by the role of a university, hospital, dataset provider, or deployment partner.",
    ],
    items: [
      "Keep the generated contact reference ID when possible",
      "Use the contact form and select General enquiry",
      "Do not send identity documents or medical records unless specifically requested through an approved secure process",
    ],
  },
  {
    id: "children",
    title: "Children and vulnerable users",
    paragraphs: [
      "The public website is intended for professional, academic, and general informational use. It is not designed to collect personal information directly from children or to provide personalised medical advice.",
      "Parents, guardians, and patients should direct medical concerns to a qualified healthcare professional or an appropriate care service.",
    ],
  },
  {
    id: "changes-contact",
    title: "Changes and contact",
    paragraphs: [
      "This notice may be updated as the project architecture, research governance, hosting configuration, or deployment scope changes. The effective date should be updated whenever a material revision is published.",
      "Questions about this notice can be submitted through the project contact form. Select General enquiry and describe the privacy topic without including sensitive clinical information.",
    ],
  },
] satisfies readonly PrivacySectionContent[];

export const privacyNavigation = privacySections.map(
  (section): PrivacyNavigationItem => ({
    id: section.id,
    label: section.title,
  }),
);
