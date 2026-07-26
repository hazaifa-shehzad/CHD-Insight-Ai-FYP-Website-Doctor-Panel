"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { FiArrowLeft, FiCheckCircle, FiRefreshCw } from "react-icons/fi";
import { AnalysisFailedState } from "@/features/analyses/components/analysis-failed-state";
import {
  getCaseStatusBadgeClasses,
  getCaseStatusLabel,
} from "@/features/cases/utils/case-status.utils";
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

  if (analysis.status === "FAILED") {
    return <AnalysisFailedState analysis={analysis} />;
  }

  if (analysis.status === "COMPLETED") {
    return (
      <motion.section
        className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-6 shadow-sm sm:p-8"
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.3 }}
        aria-labelledby="analysis-complete-title"
      >
        <span className="flex size-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
          <FiCheckCircle className="size-6" aria-hidden="true" />
        </span>
        <h1 id="analysis-complete-title" className="mt-5 text-2xl font-semibold text-foreground sm:text-3xl">
          Analysis completed
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          The multimodal output is ready. Review the prediction, confidence, model metadata, and clinical decision-support disclaimer together.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href={resultHref ?? getAnalysisResultHref(analysis.id)}
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground outline-none transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Review result
          </Link>
          {caseHref ? (
            <Link
              href={caseHref}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-5 text-sm font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <FiArrowLeft className="size-4" aria-hidden="true" />
              Back to case
            </Link>
          ) : null}
        </div>
      </motion.section>
    );
  }

  return (
    <motion.main
      className="space-y-6"
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.28 }}
    >
      <header>
        <p className="text-sm font-semibold text-primary">AI analysis</p>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Processing case {analysis.caseReference}
          </h1>
          <span
            className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${getCaseStatusBadgeClasses("processing")}`}
          >
            {getCaseStatusLabel("processing")}
          </span>
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          Keep this page open or return later. The analysis record is saved and duplicate submissions are prevented.
        </p>
      </header>
      <AnalysisStatusCard analysis={analysis} />
      <div className="rounded-xl border border-border bg-card p-5 text-sm leading-6 text-muted-foreground shadow-sm sm:p-6">
        Input validation, image processing, clinical processing, multimodal fusion, and explanation generation are completed as separate traceable stages.
      </div>
    </motion.main>
  );
}
