import type { FeedbackRecord, FeedbackStatus, SubmitFeedbackInput } from "@/features/doctor/feedback/types/feedback.types";
import type { FeedbackFormValues } from "@/features/doctor/feedback/schemas/feedback.schema";

export const formatConfidence = (confidence: number): string =>
  new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 }).format(confidence);

export const formatFeedbackDate = (value: string): string =>
  new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));

export const getFeedbackStatusLabel = (status: FeedbackStatus): string => {
  const labels: Record<FeedbackStatus, string> = {
    consistent: "Consistent",
    inconsistent: "Inconsistent",
    needs_review: "Needs review",
  };
  return labels[status];
};

export const getFeedbackDefaultValues = (feedback: FeedbackRecord | null): FeedbackFormValues => ({
  status: feedback?.status ?? "needs_review",
  clinicalLabel: feedback?.clinicalLabel ?? "",
  comments: feedback?.comments ?? "",
});

export const toSubmitFeedbackInput = (caseId: string, values: FeedbackFormValues): SubmitFeedbackInput => ({
  caseId,
  status: values.status,
  clinicalLabel: values.clinicalLabel || undefined,
  comments: values.comments?.trim() || undefined,
});
