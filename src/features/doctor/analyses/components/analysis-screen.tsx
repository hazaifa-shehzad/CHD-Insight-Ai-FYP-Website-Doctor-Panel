"use client";

import { SavedClinicalReview } from "@/features/clinical-data/components/clinical-eligibility";
import Link from "next/link";
import { useEffect } from "react";
import { isProcessingAnalysisStatus } from "../utils/analysis-status.utils";
import { useCaseAnalyses } from "../hooks/use-latest-completed-analysis";
import { analysisError } from "../hooks/use-start-analysis";
import { useClinicalData } from "@/features/clinical-data/hooks/use-clinical-data";
import { motion, useReducedMotion } from "motion/react";
import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";
import { AnalysisSkeleton } from "@/features/analyses/components/analysis-skeleton";
import { CaseReviewScreen } from "@/features/analyses/components/case-review-screen";
import { useAnalysisReadiness } from "@/features/analyses/hooks/use-analysis-readiness";
import { useStartAnalysis } from "@/features/analyses/hooks/use-start-analysis";
import type { AnalysisEligibilityConfirmation } from "@/features/analyses/components/analysis-confirmation-dialog";
import { CasePageHeader } from "@/features/cases/components/case-page-header";

interface AnalysisScreenProps {
  caseId: string;
  clinicalEditHref?: string;
  imagesEditHref?: string;
}

export function AnalysisScreen({
  caseId,
  clinicalEditHref,
  imagesEditHref,
}: AnalysisScreenProps) {
  const shouldReduceMotion = useReducedMotion();
  const readinessQuery = useAnalysisReadiness(caseId);
  const startMutation = useStartAnalysis(caseId, readinessQuery.data);
  const attempts = useCaseAnalyses(caseId);
  const form = useClinicalData(caseId);
  const latest = attempts.data?.[0];
  const version = readinessQuery.data?.reviewVersion;
  const refreshForm = form.refetch;
  useEffect(() => {
    if (version) void refreshForm({ cancelRefetch: false });
  }, [version, refreshForm]);

  if (readinessQuery.isLoading) {
    return <AnalysisSkeleton />;
  }

  if (readinessQuery.isError || !readinessQuery.data) {
    return (
      <>
        <SavedClinicalReview caseId={caseId} />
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
                Case readiness could not be checked
              </h1>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {analysisError(readinessQuery.error)}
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
      </>
    );
  }

  const readiness = readinessQuery.data;

  async function handleStartAnalysis(
    confirmation: AnalysisEligibilityConfirmation,
  ) {
    await startMutation.submit({ caseId, ...confirmation });
  }

  return (
    <motion.div
      className="space-y-6"
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.28 }}
    >
      <CasePageHeader
        title="Review case"
        description="Check that everything is correct. These details are locked once the analysis starts."
        caseReference={readiness.caseReference}
      />

      <SavedClinicalReview caseId={caseId} />
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          className="underline"
          disabled={readinessQuery.isFetching || startMutation.busy}
          onClick={() => {
            void readinessQuery.refetch();
            void attempts.refetch();
            void form.refetch();
          }}
        >
          Refresh review
        </button>
        {latest && !attempts.isError && (
          <Link
            className="font-semibold underline"
            href={
              "/doctor/analyses/" +
              latest.id +
              (latest.status === "COMPLETED" ? "/results" : "/processing")
            }
          >
            View latest attempt ({latest.status})
          </Link>
        )}
        {startMutation.uncertain && (
          <a
            className="underline"
            href={"/doctor/cases/" + caseId + "/analysis"}
          >
            Check latest case analyses
          </a>
        )}
      </div>
      <CaseReviewScreen
        readiness={readiness}
        onStartAnalysis={handleStartAnalysis}
        isStarting={startMutation.busy && !startMutation.uncertain}
        disabled={
          startMutation.uncertain ||
          startMutation.coolingDown ||
          readinessQuery.isFetching ||
          !attempts.isSuccess ||
          attempts.isFetching ||
          (!!latest && isProcessingAnalysisStatus(latest.status)) ||
          !form.isSuccess ||
          !form.data.data ||
          form.isFetching
        }
        startErrorMessage={
          startMutation.error ?? analysisError(attempts.error ?? form.error)
        }
        clinicalEditHref={
          clinicalEditHref ??
          `/doctor/cases/${encodeURIComponent(caseId)}/clinical-data`
        }
        imagesEditHref={
          imagesEditHref ??
          `/doctor/cases/${encodeURIComponent(caseId)}/uploads`
        }
      />
    </motion.div>
  );
}
