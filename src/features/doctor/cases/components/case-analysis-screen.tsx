"use client";

import Link from "next/link";
import { isProcessingAnalysisStatus } from "@/features/analyses/utils/analysis-status.utils";
import { useCaseAnalyses } from "@/features/analyses/hooks/use-latest-completed-analysis";
import { AnalysisAttempts } from "@/features/analyses/components/analysis-attempts";
import { AnalysisProcessingScreen } from "@/features/analyses/components/analysis-processing-screen";
import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";

import { buttonStyles } from "@/components/ui/button-styles";
import { AnalysisScreen } from "@/features/analyses/components/analysis-screen";
import { CASE_ROUTES } from "@/features/cases/constants/case.constants";
import { useCase } from "@/features/cases/hooks/use-case";

const actionClassName = buttonStyles.primary;

export function CaseAnalysisScreen({ caseId }: { caseId: string }) {
  const caseQuery = useCase(caseId);
  const attempts = useCaseAnalyses(caseId);

  if (caseQuery.isPending || attempts.isPending) {
    return (
      <div
        aria-label="Loading case analyses"
        className="space-y-4"
        role="status"
      >
        <div className="h-28 animate-pulse rounded-xl bg-muted" />
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (attempts.isError || caseQuery.isError || !caseQuery.data) {
    return (
      <section
        className="rounded-xl border border-destructive/25 bg-destructive/5 p-6 text-center"
        role="alert"
      >
        <FiAlertCircle
          aria-hidden="true"
          className="mx-auto size-8 text-destructive"
        />
        <h1 className="mt-3 font-semibold">Analyses could not be loaded</h1>
        <button
          className={`${buttonStyles.secondary} mt-4`}
          onClick={() => {
            void caseQuery.refetch();
            void attempts.refetch();
          }}
          type="button"
        >
          <FiRefreshCw aria-hidden="true" />
          Retry
        </button>
      </section>
    );
  }

  const clinicalCase = caseQuery.data;
  const latest = attempts.data[0];
  if (
    latest &&
    clinicalCase.status !== "archived" &&
    (isProcessingAnalysisStatus(latest.status) ||
      ["processing", "completed", "failed"].includes(clinicalCase.status))
  ) {
    return (
      <div className="space-y-4">
        <AnalysisProcessingScreen
          key={latest.id}
          caseId={caseId}
          analysisId={latest.id}
          caseHref={CASE_ROUTES.details(caseId)}
        />
        {clinicalCase.status === "failed" && (
          <Link
            href={CASE_ROUTES.workflow.review(caseId)}
            className={actionClassName}
          >
            Review current inputs
          </Link>
        )}
        {attempts.data.length > 1 && (
          <AnalysisAttempts attempts={attempts.data} />
        )}
      </div>
    );
  }
  if (["draft", "ready_for_analysis"].includes(clinicalCase.status)) {
    return (
      <AnalysisScreen
        caseId={caseId}
        clinicalEditHref={CASE_ROUTES.workflow.clinicalData(caseId)}
        imagesEditHref={CASE_ROUTES.workflow.uploads(caseId)}
      />
    );
  }

  return (
    <div className="space-y-4">
      <section className="rounded-xl border bg-card p-6">
        <h1 className="font-semibold">
          {clinicalCase.status === "archived"
            ? "Archived case. Analysis inputs are locked."
            : "No matching analysis was found."}
        </h1>
      </section>
      {latest && <AnalysisAttempts attempts={attempts.data} />}
    </div>
  );
}
