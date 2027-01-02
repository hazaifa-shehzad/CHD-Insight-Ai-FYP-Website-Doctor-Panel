import {
  CASE_STATUS_LABELS,
  PREDICTION_LABELS,
} from "@/features/doctor/dashboard/constants/dashboard.constants";
import { formatModelScore } from "@/features/results/utils/result.utils";
import type {
  CasePrediction,
  CaseStatus,
  RecentCase,
} from "@/features/doctor/dashboard/types/dashboard.types";

const numberFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function formatCompactNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatDateTime(value: string): string {
  return dateTimeFormatter.format(new Date(value));
}

/** The model's own number. It is not a percentage and not a confidence. */
export function formatCaseScore({
  predictionScore,
}: Pick<RecentCase, "predictionScore">): string {
  return typeof predictionScore === "number"
    ? formatModelScore(predictionScore)
    : "No result";
}

export function formatPregnancyWeek(weeks: number | null): string {
  return weeks === null ? "Not recorded" : `${weeks} weeks`;
}

export function formatPredictionLabel(prediction: CasePrediction): string {
  return PREDICTION_LABELS[prediction];
}

export function formatCaseStatusLabel(status: CaseStatus): string {
  return CASE_STATUS_LABELS[status];
}

export function getChangeDirection(changePercentage: number):
  | "increase"
  | "decrease"
  | "unchanged" {
  if (changePercentage > 0) {
    return "increase";
  }

  if (changePercentage < 0) {
    return "decrease";
  }

  return "unchanged";
}

export function getCaseDetailRoute(caseId: string): string {
  return `/doctor/cases/${encodeURIComponent(caseId)}`;
}
