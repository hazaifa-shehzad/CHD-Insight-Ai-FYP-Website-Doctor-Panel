import type { PredictionLabel } from "@/features/results/types/result.types";

export const RESULT_QUERY_KEYS = {
  all: ["analysis-results"] as const,
  detail: (analysisId: string) => ["analysis-results", analysisId] as const,
};

export const PREDICTION_LABELS: Record<PredictionLabel, string> = {
  CHD: "CHD pattern detected",
  NON_CHD: "No CHD pattern detected",
};

export const PREDICTION_DESCRIPTIONS: Record<PredictionLabel, string> = {
  CHD: "The model identified a pattern associated with congenital heart disease in the images and clinical data of this case.",
  NON_CHD:
    "The model did not identify a congenital heart disease pattern above its configured decision threshold.",
};

export const RESULT_DISCLAIMER =
  "CHD Insight AI is a research-oriented clinical decision support system. This output is not a diagnosis, does not establish causality, and must be interpreted by a qualified medical professional together with the complete clinical assessment.";
