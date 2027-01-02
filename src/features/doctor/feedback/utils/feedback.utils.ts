import { CLINICAL_LABEL_OPTIONS } from "@/features/doctor/feedback/constants/feedback.constants";
import type {
  ClinicalLabel,
  FeedbackContext,
  FeedbackRecord,
  FeedbackStatus,
  SubmitFeedbackInput,
} from "@/features/doctor/feedback/types/feedback.types";
import type { FeedbackFormValues } from "@/features/doctor/feedback/schemas/feedback.schema";

export const formatFeedbackDate = (value: string): string =>
  new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));

export const getFeedbackStatusLabel = (status: FeedbackStatus): string => {
  const labels: Record<FeedbackStatus, string> = {
    consistent: "Consistent",
    inconsistent: "Inconsistent",
    needs_review: "Needs review",
  };
  return labels[status];
};

export const getFeedbackDefaultValues = (
  feedback: FeedbackRecord | null,
): Partial<FeedbackFormValues> => ({
  // Nothing is chosen for the doctor, so an opinion is never saved by accident.
  status: feedback?.status,
  clinicalLabel: feedback?.clinicalLabel ?? "",
  comments: feedback?.comments ?? "",
});

export const getClinicalLabelText = (label: ClinicalLabel | null): string =>
  CLINICAL_LABEL_OPTIONS.find(({ value }) => value === label)?.label ??
  "Not specified";

export const toSubmitFeedbackInput = (
  reviewed: FeedbackContext,
  values: FeedbackFormValues,
): SubmitFeedbackInput => ({
  caseId: reviewed.caseId,
  analysisId: reviewed.analysisId,
  expectedUpdatedAt: reviewed.existingFeedback?.updatedAt ?? null,
  status: values.status,
  clinicalLabel: values.clinicalLabel || null,
  comments: values.comments?.trim() || null,
});

/** True when the saved record holds exactly what was sent, for the same analysis. */
export const sameFeedback = (
  saved: FeedbackRecord,
  sent: SubmitFeedbackInput,
): boolean =>
  saved.analysisId === sent.analysisId &&
  saved.status === sent.status &&
  saved.clinicalLabel === sent.clinicalLabel &&
  saved.comments === sent.comments;

export const sameReview = (a: FeedbackContext, b: FeedbackContext): boolean =>
  a.analysisId === b.analysisId &&
  a.existingFeedback?.updatedAt === b.existingFeedback?.updatedAt;
