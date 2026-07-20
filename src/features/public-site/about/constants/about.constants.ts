import type {
  ObjectiveItem,
  ScopeItem,
  TeamMember,
  TechnologyItem,
} from "@/features/about/types/about.types";

export const ABOUT_OBJECTIVES = [
  {
    title: "Combine complementary evidence",
    description:
      "Use prenatal ultrasound representations and structured clinical information in a multimodal classification workflow.",
    icon: "layers",
  },
  {
    title: "Make model context visible",
    description:
      "Present confidence, explainability, model version, and limitations instead of showing a prediction without context.",
    icon: "eye",
  },
  {
    title: "Protect workflow integrity",
    description:
      "Use anonymized references, controlled access, validation, immutable prediction records, and auditable actions.",
    icon: "shield",
  },
  {
    title: "Keep the architecture maintainable",
    description:
      "Separate the public and clinical frontend, application backend, relational data, file storage, and Python inference service.",
    icon: "code",
  },
] satisfies readonly ObjectiveItem[];

export const ABOUT_SCOPE = [
  {
    title: "Public project website",
    description:
      "Project purpose, methodology, supported scope, workflow, team, and secure portal entry.",
    status: "Included",
  },
  {
    title: "Authorized clinical workflow",
    description:
      "Anonymized case creation, validated inputs, analysis, explainability, reporting, and feedback.",
    status: "Included",
  },
  {
    title: "Configured CHD subtype support",
    description:
      "Subtype labels remain synchronized with the approved model class mapping and version metadata.",
    status: "Controlled",
  },
  {
    title: "Hospital and PACS integration",
    description:
      "Enterprise interoperability, certified deployment, and hospital information system integration.",
    status: "Future",
  },
] satisfies readonly ScopeItem[];

export const ABOUT_TECHNOLOGIES = [
  {
    layer: "Frontend",
    technology: "Next.js, React, TypeScript",
    purpose: "Responsive public website and authorized clinical experience.",
    icon: "code",
  },
  {
    layer: "Application backend",
    technology: "NestJS",
    purpose:
      "Authentication, authorization, case workflow, validation, reporting, and audit rules.",
    icon: "layers",
  },
  {
    layer: "AI inference",
    technology: "FastAPI, ViT, FT-Transformer",
    purpose:
      "Saved preprocessing, modality encoders, feature fusion, classification, and explainability.",
    icon: "brain",
  },
  {
    layer: "Data and storage",
    technology: "PostgreSQL, Prisma, private files",
    purpose:
      "Structured operational records with protected references to images, heatmaps, and reports.",
    icon: "database",
  },
] satisfies readonly TechnologyItem[];

export const ABOUT_TEAM = [
  {
    name: "Raja Muhammad Hazaifa Shehzad",
    role: "Software Development",
    responsibility:
      "Frontend architecture, application development, integration planning, and product experience.",
    initials: "RH",
  },
  {
    name: "Hashir Khan",
    role: "AI Model Development",
    responsibility:
      "Model training, evaluation, experiment management, and inference pipeline preparation.",
    initials: "HK",
  },
  {
    name: "Zeeshan",
    role: "Research and Documentation",
    responsibility:
      "Research review, academic documentation, methodology support, and project evidence.",
    initials: "ZS",
  },
] satisfies readonly TeamMember[];
