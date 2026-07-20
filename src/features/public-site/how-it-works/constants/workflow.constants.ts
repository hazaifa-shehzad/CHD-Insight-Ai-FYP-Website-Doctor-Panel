import type {
  ProcessingDetail,
  WorkflowStage,
} from "@/features/how-it-works/types/workflow.types";

export const IMAGE_PROCESSING_STAGE = {
  id: "image-processing",
  step: 1,
  title: "Validate and encode prenatal ultrasound images",
  shortTitle: "Image processing",
  description:
    "The upload is checked before the saved image preprocessing pipeline creates a consistent input for the vision encoder.",
  outcome: "A visual embedding representing model-relevant image features.",
  icon: "image",
  points: [
    "Verify supported format, file size, and image readability.",
    "Apply the approved resize, color, and normalization policy.",
    "Run the Vision Transformer image encoder.",
  ],
} satisfies WorkflowStage;

export const CLINICAL_PROCESSING_STAGE = {
  id: "clinical-processing",
  step: 2,
  title: "Validate and encode structured clinical information",
  shortTitle: "Clinical processing",
  description:
    "Clinical values are validated in understandable units, then mapped to the exact model-ready feature representation.",
  outcome: "A clinical embedding aligned with the trained tabular encoder.",
  icon: "database",
  points: [
    "Validate required fields, ranges, and allowed values.",
    "Preserve the original submitted values for traceability.",
    "Apply the saved clinical preprocessor and FT-Transformer encoder.",
  ],
} satisfies WorkflowStage;

export const FUSION_STAGE = {
  id: "fusion",
  step: 3,
  title: "Fuse image and clinical representations",
  shortTitle: "Multimodal fusion",
  description:
    "The two modality-specific embeddings are combined before the classification head produces the configured output.",
  outcome:
    "A fused representation for CHD or Non-CHD classification and configured subtype output.",
  icon: "brain",
  points: [
    "Keep image and clinical encoders independently testable.",
    "Combine complementary features through the trained fusion layer.",
    "Return prediction probabilities with the approved class mapping.",
  ],
} satisfies WorkflowStage;

export const EXPLAINABILITY_STAGE = {
  id: "explainability",
  step: 4,
  title: "Generate reviewable explanation context",
  shortTitle: "Explainability",
  description:
    "Explanation artifacts are generated to help the professional understand which inputs influenced the model output.",
  outcome:
    "Image attention, clinical contribution context, confidence, and model metadata.",
  icon: "eye",
  points: [
    "Generate an image attention or heatmap representation.",
    "Summarize important clinical contributors when supported.",
    "Clearly state that explanation does not prove clinical causality.",
  ],
} satisfies WorkflowStage;

export const REPORT_GENERATION_STAGE = {
  id: "report-generation",
  step: 5,
  title: "Store the analysis and generate a protected report",
  shortTitle: "Report generation",
  description:
    "The application backend stores the immutable result and prepares a report for an authorized user after the analysis completes successfully.",
  outcome:
    "A traceable decision-support record with model version, result, explanation, and disclaimer.",
  icon: "file",
  points: [
    "Record the input snapshot, timestamps, and active model version.",
    "Keep the original prediction immutable after completion.",
    "Generate a protected report with a clinical decision-support disclaimer.",
  ],
} satisfies WorkflowStage;

export const WORKFLOW_STAGES = [
  IMAGE_PROCESSING_STAGE,
  CLINICAL_PROCESSING_STAGE,
  FUSION_STAGE,
  EXPLAINABILITY_STAGE,
  REPORT_GENERATION_STAGE,
] satisfies readonly WorkflowStage[];

export const IMAGE_PROCESSING_DETAILS = [
  { label: "Input", value: "Approved prenatal ultrasound image" },
  {
    label: "Preprocessing",
    value: "Saved resize, RGB, and normalization policy",
  },
  { label: "Encoder", value: "Vision Transformer" },
] satisfies readonly ProcessingDetail[];

export const CLINICAL_PROCESSING_DETAILS = [
  { label: "Input", value: "Validated human-readable clinical fields" },
  {
    label: "Preprocessing",
    value: "Versioned feature mapping and transformation",
  },
  { label: "Encoder", value: "FT-Transformer" },
] satisfies readonly ProcessingDetail[];
