"use client";

import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";
import { AnalysisSkeleton } from "@/features/analyses/components/analysis-skeleton";
import { CaseReviewScreen } from "@/features/analyses/components/case-review-screen";
import { useAnalysisReadiness } from "@/features/analyses/hooks/use-analysis-readiness";
import { useStartAnalysis } from "@/features/analyses/hooks/use-start-analysis";
import type { AnalysisEligibilityConfirmation } from "@/features/analyses/components/analysis-confirmation-dialog";
import {
  getCaseStatusBadgeClasses,
  getCaseStatusLabel,
} from "@/features/cases/utils/case-status.utils";

interface AnalysisScreenProps {
  caseId: string;
  processingHref?: (analysisId: string) => string;
  clinicalEditHref?: string;
  imagesEditHref?: string;
}

function getErrorMessage(error: unknown): string | undefined {
  return error instanceof Error ? error.message : undefined;
}

export function AnalysisScreen({
  caseId,
  processingHref,
  clinicalEditHref,
  imagesEditHref,
}: AnalysisScreenProps) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const readinessQuery = useAnalysisReadiness(caseId);
  const startMutation = useStartAnalysis();

  if (readinessQuery.isLoading) {
    return <AnalysisSkeleton />;
  }

  if (readinessQuery.isError || !readinessQuery.data) {
    return (
      <section className="rounded-xl border border-destructive/20 bg-destructive/5 p-6" role="alert">
        <div className="flex items-start gap-3">
          <FiAlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
          <div>
            <h1 className="text-xl font-semibold text-foreground">
              Case readiness could not be checked
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Confirm that the case is available, then refresh the readiness check.
            </p>
            <button
              type="button"
              onClick={() => void readinessQuery.refetch()}
              className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <FiRefreshCw className="size-4" aria-hidden="true" />
              Check again
            </button>
          </div>
        </div>
      </section>
    );
  }

  const readiness = readinessQuery.data;

  async function handleStartAnalysis(confirmation: AnalysisEligibilityConfirmation) {
    const analysis = await startMutation.mutateAsync({
      caseId,
      ...confirmation,
    });
    router.push(
      processingHref?.(analysis.id) ??
        `/doctor/analyses/${encodeURIComponent(analysis.id)}/processing`,
    );
  }

  return (
    <motion.main
      className="space-y-6"
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.28 }}
    >
      <header className="max-w-3xl">
        <p className="text-sm font-semibold text-primary">Case review</p>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Prepare {readiness.caseReference} for analysis
          </h1>
          <span
            className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${getCaseStatusBadgeClasses("ready_for_analysis")}`}
          >
            {getCaseStatusLabel("ready_for_analysis")}
          </span>
        </div>
        <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">
          Verify the saved clinical information and prenatal ultrasound images before creating an immutable analysis input snapshot.
        </p>
      </header>

      <CaseReviewScreen
        readiness={readiness}
        onStartAnalysis={handleStartAnalysis}
        isStarting={startMutation.isPending}
        startErrorMessage={getErrorMessage(startMutation.error)}
        clinicalEditHref={
          clinicalEditHref ??
          `/doctor/cases/${encodeURIComponent(caseId)}/clinical-data`
        }
        imagesEditHref={
          imagesEditHref ?? `/doctor/cases/${encodeURIComponent(caseId)}/uploads`
        }
      />
    </motion.main>
  );
}
