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

const numberFormatter = new Intl.NumberFormat("en-US");

// The server counts in UTC days. Another time zone would move them by one day.
const dayFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const fullDayFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

/** The exact count, never rounded to "1.2K". */
export function formatCount(value: number): string {
  return numberFormatter.format(value);
}

export function formatUtcDay(day: string): string {
  return dayFormatter.format(new Date(`${day}T00:00:00Z`));
}

/** With the year, because a period of 12 months holds the same day twice. */
export function formatFullUtcDay(day: string): string {
  return fullDayFormatter.format(new Date(`${day}T00:00:00Z`));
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

export function getChangeDirection(
  changePercentage: number,
): "increase" | "decrease" | "unchanged" {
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
