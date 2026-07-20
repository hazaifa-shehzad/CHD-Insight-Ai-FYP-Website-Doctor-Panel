import type {
  ComponentScoreKey,
  PredictionLabel,
  RiskLevel,
} from "@/features/results/types/result.types";

export const RESULT_QUERY_KEYS = {
  all: ["analysis-results"] as const,
  detail: (analysisId: string) => ["analysis-results", analysisId] as const,
};

export const PREDICTION_LABELS: Record<PredictionLabel, string> = {
  CHD: "CHD pattern detected",
  NON_CHD: "No CHD pattern detected",
};

export const PREDICTION_DESCRIPTIONS: Record<PredictionLabel, string> = {
  CHD: "The model identified a pattern associated with congenital heart disease in the submitted multimodal inputs.",
  NON_CHD:
    "The model did not identify a congenital heart disease pattern above its configured decision threshold.",
};

export const RISK_LEVEL_META: Record<
  RiskLevel,
  { label: string; description: string }
> = {
  LOW: {
    label: "Lower model-indicated concern",
    description: "The output does not remove the need for routine clinical assessment.",
  },
  MODERATE: {
    label: "Moderate model-indicated concern",
    description: "Review the complete case and consider additional clinical assessment.",
  },
  HIGH: {
    label: "Higher model-indicated concern",
    description: "Prompt specialist review is appropriate within the applicable clinical pathway.",
  },
};

export const COMPONENT_SCORE_LABELS: Record<ComponentScoreKey, string> = {
  IMAGE: "Ultrasound model",
  CLINICAL: "Clinical model",
  FUSION: "Multimodal fusion",
};

export const RESULT_DISCLAIMER =
  "CHD Insight AI is a research-oriented clinical decision support system. This output is not a diagnosis, does not establish causality, and must be interpreted by a qualified medical professional together with the complete clinical assessment.";
