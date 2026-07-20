import type {
  FeatureItem,
  ResearchPrinciple,
  TrustMetric,
  WorkflowStepItem,
} from "@/features/home/types/home.types";

export const HOME_TRUST_METRICS: readonly TrustMetric[] = [
  {
    value: 2,
    label: "Input modalities",
    detail: "Prenatal ultrasound and structured clinical data",
  },
  {
    value: 3,
    label: "Evaluation folds",
    detail: "Patient-separated cross-validation structure",
  },
  {
    value: 5,
    label: "Configured CHD classes",
    detail: "Subtype scope remains tied to the approved model mapping",
  },
];

export const HOME_FEATURES = [
  {
    title: "Multimodal case analysis",
    description:
      "Combines approved prenatal ultrasound images with validated clinical inputs instead of treating either source in isolation.",
    icon: "layers",
  },
  {
    title: "Explainable outputs",
    description:
      "Pairs predictions with model confidence, image attention, clinical contributors, and version information for professional review.",
    icon: "eye",
  },
  {
    title: "Traceable reporting",
    description:
      "Keeps case references, input snapshots, model metadata, and generated reports connected throughout the analysis lifecycle.",
    icon: "report",
  },
  {
    title: "Privacy-aware workflow",
    description:
      "Uses anonymized case references and controlled access so public visitors never interact with patient or operational data.",
    icon: "shield",
  },
] satisfies readonly FeatureItem[];

export const HOME_WORKFLOW_STEPS = [
  {
    step: 1,
    title: "Create an anonymized case",
    description:
      "Authorized users begin with a unique research or clinical case reference.",
    icon: "lock",
  },
  {
    step: 2,
    title: "Add image and clinical inputs",
    description:
      "Supported ultrasound images and required structured fields are validated before analysis.",
    icon: "database",
  },
  {
    step: 3,
    title: "Run multimodal inference",
    description:
      "Independent encoders produce image and clinical features that are fused for classification.",
    icon: "fusion",
  },
  {
    step: 4,
    title: "Review explanation and report",
    description:
      "The professional reviews the result, confidence, explainability, and documented limitations.",
    icon: "file",
  },
] satisfies readonly WorkflowStepItem[];

export const HOME_RESEARCH_PRINCIPLES = [
  {
    title: "Separated responsibilities",
    description:
      "The Next.js interface, NestJS application backend, and FastAPI inference service remain independently maintainable.",
    icon: "layers",
  },
  {
    title: "Versioned model context",
    description:
      "Every completed analysis can be associated with the preprocessing, class mapping, and model version used.",
    icon: "brain",
  },
  {
    title: "Controlled research data",
    description:
      "The complete training dataset stays outside operational application storage and public routes.",
    icon: "database",
  },
] satisfies readonly ResearchPrinciple[];
