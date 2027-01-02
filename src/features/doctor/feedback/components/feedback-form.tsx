"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { FiSave } from "react-icons/fi";
import { buttonStyles } from "@/components/ui/button-styles";
import { ClinicalLabelField } from "@/features/doctor/feedback/components/clinical-label-field";
import { FeedbackComments } from "@/features/doctor/feedback/components/feedback-comments";
import { FeedbackStatusOptions } from "@/features/doctor/feedback/components/feedback-status-options";
import {
  FeedbackNotSaved,
  FeedbackOutdated,
  UnconfirmedFeedback,
  useSubmitFeedback,
} from "@/features/doctor/feedback/hooks/use-submit-feedback";
import {
  feedbackSchema,
  type FeedbackFormValues,
} from "@/features/doctor/feedback/schemas/feedback.schema";
import type { FeedbackContext } from "@/features/doctor/feedback/types/feedback.types";
import { ApiError } from "@/lib/api-error";
import {
  formatFeedbackDate,
  getFeedbackDefaultValues,
  sameReview,
  toSubmitFeedbackInput,
} from "@/features/doctor/feedback/utils/feedback.utils";

interface FeedbackFormProps {
  /** What the doctor is looking at. A save is only ever for this analysis and version. */
  reviewed: FeedbackContext;
  /** What the server has now. */
  latest: FeedbackContext;
  archived: boolean;
  onReview: (context: FeedbackContext) => void;
  onEdited: () => void;
  onSaved: () => void;
}

function describeFailure(error: unknown): string | null {
  if (!error || error instanceof FeedbackOutdated) return null;
  if (error instanceof UnconfirmedFeedback)
    return "The connection was interrupted and the outcome is unknown. Your text is still here. Check whether it was saved before you send it again.";
  if (error instanceof FeedbackNotSaved)
    return "Your feedback was not saved. Your text is still here, so you can try again.";
  if (error instanceof ApiError) {
    if (error.status === 403 || error.status === 404)
      return "This case does not exist, or you do not have access to it.";
    if (error.status === 409)
      return "The case does not accept feedback at the moment. It may have been archived.";
    return error.message;
  }
  return "The request could not be completed.";
}

export function FeedbackForm({
  reviewed,
  latest,
  archived,
  onReview,
  onEdited,
  onSaved,
}: FeedbackFormProps) {
  const { existingFeedback } = reviewed;
  const mutation = useSubmitFeedback(reviewed.caseId);
  const sending = useRef(false);
  const form = useForm<FeedbackFormValues>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: getFeedbackDefaultValues(existingFeedback),
    mode: "onBlur",
  });

  const { isDirty } = form.formState;
  const outdated = !sameReview(reviewed, latest);
  const newerAnalysis = reviewed.analysisId !== latest.analysisId;
  const unconfirmed = mutation.error instanceof UnconfirmedFeedback;
  // An unknown outcome is looked up first: the change may be this save itself.
  const conflict = outdated && isDirty && !mutation.isPending && !unconfirmed;
  const failure = describeFailure(mutation.error);
  const fieldsLocked = mutation.isPending || unconfirmed;

  const showLatest = () => {
    form.reset(getFeedbackDefaultValues(latest.existingFeedback));
    mutation.reset();
    onReview(latest);
  };

  useEffect(() => {
    if (isDirty) onEdited();
  }, [isDirty, onEdited]);

  // A refresh may replace what is on screen only while nothing has been typed.
  useEffect(() => {
    if (!outdated || isDirty || mutation.isPending) return;
    form.reset(getFeedbackDefaultValues(latest.existingFeedback));
    onReview(latest);
  }, [outdated, isDirty, mutation.isPending, latest, form, onReview]);

  const handleSubmit = form.handleSubmit((values) => {
    if (sending.current || (!unconfirmed && (outdated || archived))) return;
    sending.current = true;
    mutation.mutate(
      {
        input: toSubmitFeedbackInput(reviewed, values),
        checkOnly: unconfirmed,
      },
      {
        onSuccess: onSaved,
        onSettled: () => {
          sending.current = false;
        },
      },
    );
  });

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
      noValidate
    >
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-card-foreground">
          {existingFeedback
            ? "Update your feedback"
            : "Submit clinical feedback"}
        </h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Review the AI output based on the information available to you. This
          feedback supports evaluation and does not replace a formal diagnosis.
        </p>
        {existingFeedback ? (
          <p className="mt-1 text-sm text-muted-foreground">
            Last saved {formatFeedbackDate(existingFeedback.updatedAt)}
          </p>
        ) : null}
      </div>
      <div className="space-y-6">
        <FeedbackStatusOptions
          value={form.watch("status")}
          onChange={(value) =>
            form.setValue("status", value, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
          disabled={fieldsLocked}
          error={form.formState.errors.status?.message}
        />
        <div className="grid gap-6 lg:grid-cols-2">
          <ClinicalLabelField
            value={form.watch("clinicalLabel") ?? ""}
            onChange={(value) =>
              form.setValue("clinicalLabel", value, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
            disabled={fieldsLocked}
            error={form.formState.errors.clinicalLabel?.message}
          />
          <FeedbackComments
            value={form.watch("comments") ?? ""}
            onChange={(value) =>
              form.setValue("comments", value, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
            disabled={fieldsLocked}
            error={form.formState.errors.comments?.message}
          />
        </div>
      </div>
      {conflict ? (
        <div
          role="alert"
          className="mt-6 rounded-lg border border-destructive/25 bg-destructive/5 p-4"
        >
          <p className="text-sm font-semibold text-foreground">
            {newerAnalysis
              ? "A newer analysis of this case has finished"
              : "This feedback was changed somewhere else"}
          </p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {newerAnalysis
              ? "You wrote this for the earlier analysis, so it cannot be saved for the newer one. Copy any text that you want to keep first."
              : "Your changes are not saved. Choose which version you want to continue with."}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={showLatest}
              className={buttonStyles.secondary}
            >
              {newerAnalysis
                ? "Review the newer analysis"
                : "Use the saved version"}
            </button>
            {newerAnalysis ? null : (
              <button
                type="button"
                onClick={() => {
                  mutation.reset();
                  onReview(latest);
                }}
                className={buttonStyles.secondary}
              >
                Keep my changes
              </button>
            )}
          </div>
        </div>
      ) : archived ? (
        <p role="alert" className="mt-6 text-sm leading-6 text-destructive">
          This case was archived. Restore it to save your changes.
        </p>
      ) : failure ? (
        <p role="alert" className="mt-6 text-sm leading-6 text-destructive">
          {failure}
        </p>
      ) : null}
      <div className="mt-7 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-end">
        <button
          type="button"
          onClick={() => form.reset(getFeedbackDefaultValues(existingFeedback))}
          disabled={fieldsLocked || !isDirty}
          className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reset changes
        </button>
        <button
          type="submit"
          disabled={
            mutation.isPending || conflict || (archived && !unconfirmed)
          }
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FiSave className="size-4" aria-hidden="true" />
          {mutation.isPending
            ? unconfirmed
              ? "Checking…"
              : "Saving feedback…"
            : unconfirmed
              ? "Check whether it was saved"
              : existingFeedback
                ? "Update feedback"
                : "Save feedback"}
        </button>
      </div>
    </form>
  );
}
