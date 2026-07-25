import type {
  FeatureItem,
  ResearchPrinciple,
  TrustMetric,
  WorkflowStepItem,
} from "@/features/home/types/home.types";

export const HOME_TRUST_METRICS: readonly TrustMetric[] = [
  {
    label: "Decision support",
    detail: "Keeps qualified professionals responsible for every review",
  },
  {
    label: "Professional oversight",
    detail: "Keeps authorized healthcare users in control",
  },
  {
    label: "Privacy-aware access",
    detail: "Uses anonymized references and controlled portal access",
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
      "Presents analysis context and limitations for professional review.",
    icon: "eye",
  },
  {
    title: "Traceable reporting",
    description:
      "Keeps case references, input snapshots, model metadata, and generated reports connected throughout the analysis lifecycle.",
    icon: "report",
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
      "The submitted evidence is processed for CHD or Non-CHD classification.",
    icon: "fusion",
  },
  {
    step: 4,
    title: "Review explanation and report",
    description:
      "The professional reviews the result and documented limitations.",
    icon: "file",
  },
] satisfies readonly WorkflowStepItem[];

export const HOME_RESEARCH_PRINCIPLES = [
  {
    title: "Research prototype",
    description:
      "Current capability is limited to CHD or Non-CHD classification.",
    icon: "layers",
  },
  {
    title: "Evidence in context",
    description:
      "Image and clinical information remain available for professional review.",
    icon: "brain",
  },
  {
    title: "Transparent scope",
    description:
      "Capabilities and limitations are stated clearly throughout the product.",
    icon: "shield",
  },
] satisfies readonly ResearchPrinciple[];
