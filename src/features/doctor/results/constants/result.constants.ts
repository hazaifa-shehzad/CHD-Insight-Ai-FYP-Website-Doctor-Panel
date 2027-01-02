import type { PredictionLabel } from "@/features/results/types/result.types";

export const RESULT_QUERY_KEYS = {
  all: ["analysis-results"] as const,
  detail: (analysisId: string) => ["analysis-results", analysisId] as const,
};

export const PREDICTION_LABELS: Record<PredictionLabel, string> = {
  CHD: "CHD",
  NON_CHD: "Non-CHD",
};

export const PREDICTION_DESCRIPTIONS: Record<PredictionLabel, string> = {
  CHD: "The model score reached the decision threshold for congenital heart disease. This does not confirm the disease and says nothing about its type or severity.",
  NON_CHD:
    "The model score was below the decision threshold for congenital heart disease. This does not rule out the disease.",
};

export const RESULT_DISCLAIMER =
  "CHD Insight AI is a research-oriented clinical decision support system. This output is not a diagnosis, does not establish causality, and must be interpreted by a qualified medical professional together with the complete clinical assessment.";
