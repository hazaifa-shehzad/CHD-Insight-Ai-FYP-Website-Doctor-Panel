"use client";

import { motion, useReducedMotion } from "motion/react";
import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";
import { CaseStepNavigation } from "@/features/cases/components/case-step-navigation";
import { PredictionResultCard } from "@/features/results/components/prediction-result-card";
import { ResultActions } from "@/features/results/components/result-actions";
import { ResultHeader } from "@/features/results/components/result-header";
import { ResultSkeleton } from "@/features/results/components/result-skeleton";
import { ResultTechnicalDetails } from "@/features/results/components/result-technical-details";
import { useAnalysisResult } from "@/features/results/hooks/use-analysis-result";

interface ResultScreenProps {
  analysisId: string;
  caseHref?: string;
  /** Show the case steps, for pages without the case navigation. */
  showSteps?: boolean;
}

export function ResultScreen({
  analysisId,
  caseHref,
  showSteps = false,
}: ResultScreenProps) {
  const shouldReduceMotion = useReducedMotion();
  const resultQuery = useAnalysisResult(analysisId);

  if (resultQuery.isLoading) {
    return <ResultSkeleton />;
  }

  if (resultQuery.isError || !resultQuery.data) {
    return (
      <section
        className="rounded-xl border border-destructive/20 bg-destructive/5 p-6"
        role="alert"
      >
        <div className="flex items-start gap-3">
          <FiAlertCircle
            className="mt-0.5 size-5 shrink-0 text-destructive"
            aria-hidden="true"
          />
          <div>
            <h1 className="text-xl font-semibold text-foreground">
              Result is unavailable
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              The completed result could not be retrieved. Refresh the protected
              result record.
            </p>
            <button
              type="button"
              onClick={() => void resultQuery.refetch()}
              className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <FiRefreshCw className="size-4" aria-hidden="true" />
              Refresh result
            </button>
          </div>
        </div>
      </section>
    );
  }

  const result = resultQuery.data;
  const resolvedCaseHref =
    caseHref ?? `/doctor/cases/${encodeURIComponent(result.caseId)}`;

  return (
    <>
    {showSteps ? (
      <CaseStepNavigation caseId={result.caseId} activeStep="result" />
    ) : null}
    <motion.div
      className="space-y-6"
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.28 }}
    >
      <ResultHeader result={result} />
      <PredictionResultCard result={result} />
      <ResultActions
        analysisId={result.analysisId}
        caseHref={resolvedCaseHref}
        reportAvailable={result.reportAvailable}
      />
      <ResultTechnicalDetails result={result} />
    </motion.div>
    </>
  );
}
