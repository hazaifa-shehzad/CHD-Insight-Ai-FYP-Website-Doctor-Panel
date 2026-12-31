"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { FiArrowLeft, FiCheck, FiRefreshCw } from "react-icons/fi";
import { buttonStyles } from "@/components/ui/button-styles";
import { AnalysisFailedState } from "@/features/analyses/components/analysis-failed-state";
import { CaseStepNavigation } from "@/features/cases/components/case-step-navigation";
import { CasePageHeader } from "@/features/cases/components/case-page-header";
import { AnalysisSkeleton } from "@/features/analyses/components/analysis-skeleton";
import { AnalysisStatusCard } from "@/features/analyses/components/analysis-status-card";
import { useAnalysisStatus } from "@/features/analyses/hooks/use-analysis-status";
import { getAnalysisResultHref } from "@/features/analyses/utils/analysis-status.utils";

interface AnalysisProcessingScreenProps {
  analysisId: string;
  caseHref?: string;
  resultHref?: string;
}

export function AnalysisProcessingScreen({
  analysisId,
  caseHref,
  resultHref,
}: AnalysisProcessingScreenProps) {
  const shouldReduceMotion = useReducedMotion();
  const statusQuery = useAnalysisStatus(analysisId);

  if (statusQuery.isLoading) {
    return <AnalysisSkeleton />;
  }

  if (statusQuery.isError || !statusQuery.data) {
    return (
      <section className="rounded-xl border border-destructive/20 bg-destructive/5 p-6">
        <h1 className="text-xl font-semibold text-foreground">
          Analysis status is unavailable
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          The status could not be refreshed. Your submitted case remains saved.
        </p>
        <button
          type="button"
          onClick={() => void statusQuery.refetch()}
          className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <FiRefreshCw className="size-4" aria-hidden="true" />
          Refresh status
        </button>
      </section>
    );
  }

  const analysis = statusQuery.data;
  const steps = (
    <CaseStepNavigation caseId={analysis.caseId} activeStep="analysis" />
  );

  if (analysis.status === "FAILED") {
    return (
      <>
        {steps}
        <AnalysisFailedState analysis={analysis} />
      </>
    );
  }

  if (analysis.status === "COMPLETED") {
    return (
      <>
      {steps}
      <motion.section
        className="rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8"
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.3 }}
        aria-labelledby="analysis-complete-title"
      >
        <span className="grid size-12 place-items-center rounded-full bg-emerald-50 text-emerald-800">
          <FiCheck className="size-6" aria-hidden="true" />
        </span>
        <h1
          id="analysis-complete-title"
          className="mt-5 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
        >
          Analysis complete
        </h1>
        <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">
          The result for {analysis.caseReference} is ready for your review.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href={resultHref ?? getAnalysisResultHref(analysis.id)}
            className={buttonStyles.primary}
          >
            Review result
          </Link>
          {caseHref ? (
            <Link
              href={caseHref}
              className={buttonStyles.secondary}
            >
              <FiArrowLeft className="size-4" aria-hidden="true" />
              Back to case
            </Link>
          ) : null}
        </div>
      </motion.section>
      </>
    );
  }

  return (
    <>
    {steps}
    <motion.div
      className="space-y-6"
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.28 }}
    >
      <CasePageHeader
        title="Analysis in progress"
        description="You can stay on this page or come back later. The case is saved."
        caseReference={analysis.caseReference}
      />
      <AnalysisStatusCard analysis={analysis} />
    </motion.div>
    </>
  );
}
