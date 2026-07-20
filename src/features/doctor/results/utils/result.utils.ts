import { PREDICTION_LABELS } from "@/features/results/constants/result.constants";
import type { AnalysisResult, PredictionLabel } from "@/features/results/types/result.types";
import { confidenceToPercent } from "@/features/results/utils/confidence.utils";

export function formatResultDate(value: string): string {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function formatDuration(durationMs: number): string {
  if (durationMs < 1_000) {
    return `${Math.max(0, Math.round(durationMs))} ms`;
  }

  const totalSeconds = Math.round(durationMs / 1_000);
  if (totalSeconds < 60) {
    return `${totalSeconds} sec`;
  }

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes} min ${seconds} sec`;
}

export function getPredictionLabel(prediction: PredictionLabel): string {
  return PREDICTION_LABELS[prediction];
}

export function buildResultSummary(result: AnalysisResult): string {
  const confidence = confidenceToPercent(result.confidence);
  const classText = result.chdClass ? `, class ${result.chdClass.name}` : "";

  return `${result.caseReference}: ${getPredictionLabel(result.prediction)}${classText} with ${confidence}% model confidence. Clinical decision support only.`;
}
