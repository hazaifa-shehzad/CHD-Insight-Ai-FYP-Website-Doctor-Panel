export const METHODOLOGY_SECTION_IDS = {
  pipeline: "data-pipeline",
  imageModel: "image-model",
  clinicalModel: "clinical-model",
  fusion: "fusion-model",
  explainability: "explainability-methods",
  evaluation: "evaluation-process",
} as const;

export const METHODOLOGY_PAGE_CONTENT = {
  eyebrow: "Research methodology",
  title: "A traceable path from raw prenatal data to explainable model evidence",
  description:
    "The methodology separates data governance, modality-specific learning, multimodal fusion, evaluation, and interpretation so every result can be reviewed and reproduced.",
  versionLabel: "Working research protocol",
} as const;
