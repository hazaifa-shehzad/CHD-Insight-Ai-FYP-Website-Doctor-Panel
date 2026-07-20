"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { FiSave } from "react-icons/fi";
import { ClinicalLabelField } from "@/features/doctor/feedback/components/clinical-label-field";
import { FeedbackComments } from "@/features/doctor/feedback/components/feedback-comments";
import { FeedbackStatusOptions } from "@/features/doctor/feedback/components/feedback-status-options";
import { useSubmitFeedback } from "@/features/doctor/feedback/hooks/use-submit-feedback";
import { feedbackSchema, type FeedbackFormValues } from "@/features/doctor/feedback/schemas/feedback.schema";
import type { FeedbackRecord } from "@/features/doctor/feedback/types/feedback.types";
import { getFeedbackDefaultValues, toSubmitFeedbackInput } from "@/features/doctor/feedback/utils/feedback.utils";

interface FeedbackFormProps {
  caseId: string;
  existingFeedback: FeedbackRecord | null;
  onSaved: (feedback: FeedbackRecord) => void;
}

export function FeedbackForm({ caseId, existingFeedback, onSaved }: FeedbackFormProps) {
  const mutation = useSubmitFeedback();
  const form = useForm<FeedbackFormValues>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: getFeedbackDefaultValues(existingFeedback),
    mode: "onBlur",
  });

  useEffect(() => {
    form.reset(getFeedbackDefaultValues(existingFeedback));
  }, [existingFeedback, form]);

  const handleSubmit = form.handleSubmit(async (values) => {
    const feedback = await mutation.mutateAsync(toSubmitFeedbackInput(caseId, values));
    onSaved(feedback);
  });

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6" noValidate>
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-card-foreground">Submit clinical feedback</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">Review the AI output based on the information available to you. This feedback supports evaluation and does not replace a formal diagnosis.</p>
      </div>
      <div className="space-y-6">
        <FeedbackStatusOptions
          value={form.watch("status")}
          onChange={(value) => form.setValue("status", value, { shouldDirty: true, shouldValidate: true })}
          disabled={mutation.isPending}
          error={form.formState.errors.status?.message}
        />
        <div className="grid gap-6 lg:grid-cols-2">
          <ClinicalLabelField
            value={form.watch("clinicalLabel") ?? ""}
            onChange={(value) => form.setValue("clinicalLabel", value, { shouldDirty: true, shouldValidate: true })}
            disabled={mutation.isPending}
            error={form.formState.errors.clinicalLabel?.message}
          />
          <FeedbackComments
            value={form.watch("comments") ?? ""}
            onChange={(value) => form.setValue("comments", value, { shouldDirty: true, shouldValidate: true })}
            disabled={mutation.isPending}
            error={form.formState.errors.comments?.message}
          />
        </div>
      </div>
      <div className="mt-7 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-end">
        <button
          type="button"
          onClick={() => form.reset(getFeedbackDefaultValues(existingFeedback))}
          disabled={mutation.isPending || !form.formState.isDirty}
          className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
        >Reset changes</button>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FiSave className="size-4" aria-hidden="true" />
          {mutation.isPending ? "Saving feedback…" : existingFeedback ? "Update feedback" : "Save feedback"}
        </button>
      </div>
    </form>
  );
}
