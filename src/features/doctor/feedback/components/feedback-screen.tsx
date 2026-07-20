"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";
import { FeedbackForm } from "@/features/doctor/feedback/components/feedback-form";
import { FeedbackFormSkeleton } from "@/features/doctor/feedback/components/feedback-form-skeleton";
import { FeedbackSuccessState } from "@/features/doctor/feedback/components/feedback-success-state";
import { FeedbackSummary } from "@/features/doctor/feedback/components/feedback-summary";
import { useFeedback } from "@/features/doctor/feedback/hooks/use-feedback";
import type { FeedbackRecord } from "@/features/doctor/feedback/types/feedback.types";

interface FeedbackScreenProps { caseId: string }

export function FeedbackScreen({ caseId }: FeedbackScreenProps) {
  const query = useFeedback(caseId);
  const reduce = useReducedMotion();
  const [savedFeedback, setSavedFeedback] = useState<FeedbackRecord | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  if (query.isLoading) return <FeedbackFormSkeleton />;
  if (query.isError || !query.data) {
    return (
      <section className="rounded-xl border border-destructive/20 bg-destructive/5 p-6" role="alert">
        <div className="flex gap-3">
          <FiAlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
          <div>
            <h1 className="font-semibold text-foreground">Unable to load feedback</h1>
            <p className="mt-1 text-sm text-muted-foreground">The case review information could not be retrieved.</p>
            <button type="button" onClick={() => query.refetch()} className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><FiRefreshCw aria-hidden="true" /> Retry</button>
          </div>
        </div>
      </section>
    );
  }

  const currentFeedback = savedFeedback ?? query.data.existingFeedback;
  const showSuccess = Boolean(savedFeedback && !isEditing);

  return (
    <motion.main initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="mx-auto w-full max-w-6xl space-y-5">
      <header>
        <p className="text-sm font-semibold text-primary">Doctor portal</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Clinical feedback</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">Document whether the AI result is clinically consistent, inconsistent, or requires additional review.</p>
      </header>
      <FeedbackSummary context={query.data} />
      {showSuccess && currentFeedback ? (
        <FeedbackSuccessState feedback={currentFeedback} onEdit={() => setIsEditing(true)} />
      ) : (
        <FeedbackForm
          caseId={caseId}
          existingFeedback={currentFeedback}
          onSaved={(feedback) => {
            setSavedFeedback(feedback);
            setIsEditing(false);
          }}
        />
      )}
    </motion.main>
  );
}
