"use client";

import Link from "next/link";
import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";

import { AnalysisScreen } from "@/features/analyses/components/analysis-screen";
import { CASE_ROUTES } from "@/features/cases/constants/case.constants";
import { useCase } from "@/features/cases/hooks/use-case";
import { getCasePermissions } from "@/features/cases/utils/case-permissions";

const actionClassName =
  "inline-flex min-h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90";

export function CaseAnalysisScreen({ caseId }: { caseId: string }) {
  const caseQuery = useCase(caseId);

  if (caseQuery.isPending) {
    return (
      <div aria-label="Loading case analyses" className="space-y-4" role="status">
        <div className="h-28 animate-pulse rounded-xl bg-muted" />
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (caseQuery.isError || !caseQuery.data) {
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
          className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-4 text-sm font-semibold"
          onClick={() => void caseQuery.refetch()}
          type="button"
        >
          <FiRefreshCw aria-hidden="true" />
          Retry
        </button>
      </section>
    );
  }

  const clinicalCase = caseQuery.data;
  const permissions = getCasePermissions(clinicalCase);
  const base = CASE_ROUTES.details(caseId);

  if (clinicalCase.status === "ready_for_analysis") {
    return (
      <AnalysisScreen
        caseId={caseId}
        clinicalEditHref={CASE_ROUTES.workflow.clinicalData(caseId)}
        imagesEditHref={CASE_ROUTES.workflow.uploads(caseId)}
      />
    );
  }

  if (clinicalCase.status === "processing") {
    return (
      <section className="rounded-xl border border-primary/25 bg-primary/5 p-6">
        <p className="text-sm font-semibold text-primary">Current analysis</p>
        <h1 className="mt-1 text-2xl font-semibold">Analysis is processing</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Inputs are locked while the immutable analysis snapshot is being
          processed. This page will reflect the latest case status.
        </p>
        <button
          className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold"
          onClick={() => void caseQuery.refetch()}
          type="button"
        >
          <FiRefreshCw aria-hidden="true" />
          Refresh status
        </button>
      </section>
    );
  }

  if (clinicalCase.status === "failed") {
    return (
      <section
        className="rounded-xl border border-destructive/25 bg-destructive/5 p-6"
        role="alert"
      >
        <p className="text-sm font-semibold text-destructive">Analysis failed</p>
        <h1 className="mt-1 text-2xl font-semibold">Review failure</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {clinicalCase.failureResolution?.message ??
            "The failure requires authorized clinical review."}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {permissions.canEditClinicalData ? (
            <Link
              className={actionClassName}
              href={CASE_ROUTES.workflow.clinicalData(caseId)}
            >
              Correct inputs
            </Link>
          ) : null}
          {permissions.canRetryAnalysis ? (
            <Link
              className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-semibold"
              href={CASE_ROUTES.workflow.review(caseId)}
            >
              Review and retry
            </Link>
          ) : null}
        </div>
      </section>
    );
  }

  if (clinicalCase.status === "completed") {
    return (
      <section className="rounded-xl border border-border bg-card p-6">
        <p className="text-sm font-semibold text-primary">Finalized analysis</p>
        <h1 className="mt-1 text-2xl font-semibold">
          The analysis is complete
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The prediction and its input snapshot are immutable and remain
          traceable in this case record.
        </p>
        <Link className={`${actionClassName} mt-5`} href={`${base}/result`}>
          View result
        </Link>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-dashed border-border bg-card px-6 py-14 text-center">
      <h1 className="font-semibold text-foreground">No analysis is available</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {clinicalCase.status === "archived"
          ? "Restore this archived case before preparing a new analysis."
          : "Complete clinical data and uploads before reviewing the case for analysis."}
      </p>
      {clinicalCase.status === "draft" ? (
        <Link
          className={`${actionClassName} mt-5`}
          href={CASE_ROUTES.workflow.clinicalData(caseId)}
        >
          Continue case
        </Link>
      ) : null}
    </section>
  );
}
