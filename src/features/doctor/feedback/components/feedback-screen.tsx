"use client";

import { motion, useReducedMotion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { getAnalysisResultHref } from "@/features/analyses/utils/analysis-status.utils";
import { CASE_ROUTES } from "@/features/cases/constants/case.constants";
import { useCase } from "@/features/cases/hooks/use-case";
import { FeedbackForm } from "@/features/doctor/feedback/components/feedback-form";
import { FeedbackFormSkeleton } from "@/features/doctor/feedback/components/feedback-form-skeleton";
import { FeedbackSuccessState } from "@/features/doctor/feedback/components/feedback-success-state";
import { FeedbackSummary } from "@/features/doctor/feedback/components/feedback-summary";
import { useFeedback } from "@/features/doctor/feedback/hooks/use-feedback";
import type { FeedbackContext } from "@/features/doctor/feedback/types/feedback.types";
import { ResultMessage } from "@/features/results/components/result-message";
import { ApiError } from "@/lib/api-error";

interface FeedbackScreenProps {
  caseId: string;
}

/**
 * Feedback belongs to the newest completed analysis of a case. A link from a
 * result names its analysis, so an older result never opens another one's form.
 */
export function FeedbackScreen({ caseId }: FeedbackScreenProps) {
  const requested = useSearchParams().get("analysis");
  const caseQuery = useCase(caseId);
  const query = useFeedback(caseId);

  // A failed refresh keeps the page, because it may hold unsaved text.
  if (query.data && caseQuery.data) {
    return (
      <FeedbackReview
        key={caseId}
        requested={requested}
        latest={query.data}
        archived={caseQuery.data.status === "archived"}
      />
    );
  }

  if (
    query.isPending ||
    caseQuery.isPending ||
    query.isFetching ||
    caseQuery.isFetching
  )
    return <FeedbackFormSkeleton />;

  if (
    caseQuery.data &&
    query.error instanceof ApiError &&
    query.error.status === 404
  )
    return (
      <ResultMessage
        title="Feedback is not available yet"
        description={
          caseQuery.data.status === "archived"
            ? "This archived case has no completed analysis, so it has no feedback."
            : "Clinical feedback can be recorded after an analysis of this case has finished."
        }
        links={[
          {
            label: "Go to analyses",
            href: `${CASE_ROUTES.details(caseId)}/analysis`,
          },
        ]}
      />
    );

  return (
    <ResultMessage
      title="Feedback could not be loaded"
      description="The saved feedback could not be read or verified. Try again in a moment."
      onRetry={() => {
        if (caseQuery.isError) void caseQuery.refetch();
        if (query.isError) void query.refetch();
      }}
    />
  );
}

function FeedbackReview({
  requested,
  latest,
  archived,
}: {
  requested: string | null;
  latest: FeedbackContext;
  archived: boolean;
}) {
  const reduce = useReducedMotion();
  const [reviewed, setReviewed] = useState(latest);
  const [view, setView] = useState<"form" | "saved">("form");
  const [edited, setEdited] = useState(false);
  const markEdited = useCallback(() => setEdited(true), []);

  // Text that was being written when the case was archived stays on screen.
  const readOnly = archived && !edited;
  const showForm = view === "form" && !readOnly;
  const saved = latest.existingFeedback;
  const context = showForm ? reviewed : latest;

  if (requested && requested !== context.analysisId)
    return (
      <ResultMessage
        title="Feedback is closed for this analysis"
        description="Feedback can only be given on the newest completed analysis of a case. You opened this page from another analysis, so nothing is recorded for it here."
        links={[
          {
            label: "Give feedback on the newest analysis",
            href: `${CASE_ROUTES.details(context.caseId)}/feedback`,
          },
          {
            label: "Back to the result",
            href: getAnalysisResultHref(requested),
          },
        ]}
      />
    );

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full space-y-5"
    >
      <header>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Clinical feedback
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
          Document whether the AI result is clinically consistent, inconsistent,
          or requires additional review.
        </p>
      </header>
      <FeedbackSummary context={context} />
      {archived && !edited ? (
        <p
          role="status"
          className="rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground"
        >
          This case is archived, so feedback is read-only. Restore the case to
          change it.
        </p>
      ) : null}
      {showForm ? (
        <FeedbackForm
          reviewed={reviewed}
          latest={latest}
          archived={archived}
          onReview={setReviewed}
          onEdited={markEdited}
          onSaved={() => {
            setView("saved");
            setEdited(false);
            toast.success("Clinical feedback saved");
          }}
        />
      ) : saved ? (
        <FeedbackSuccessState
          feedback={saved}
          onEdit={
            readOnly
              ? undefined
              : () => {
                  setReviewed(latest);
                  setView("form");
                }
          }
        />
      ) : (
        <p className="rounded-xl border border-dashed border-border bg-card px-6 py-10 text-center text-sm text-muted-foreground">
          No feedback was recorded for this analysis.
        </p>
      )}
    </motion.div>
  );
}
