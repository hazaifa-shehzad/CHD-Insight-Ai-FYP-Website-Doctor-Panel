"use client";

import type { ReactNode } from "react";
import { FiRefreshCw } from "react-icons/fi";

import { buttonStyles } from "@/components/ui/button-styles";
import { useLatestCompletedAnalysis } from "@/features/analyses/hooks/use-latest-completed-analysis";
import { CASE_ROUTES } from "@/features/cases/constants/case.constants";
import { ResultScreen } from "@/features/results/components/result-screen";
import { ResultSkeleton } from "@/features/results/components/result-skeleton";

/** Finds the newest finished analysis of a case, and says so when there is none. */
export function CaseLatestAnalysis({
  caseId,
  children,
}: {
  caseId: string;
  children: (analysisId: string) => ReactNode;
}) {
  const query = useLatestCompletedAnalysis(caseId);

  if (query.isPending) return <ResultSkeleton />;
  if (query.data) return children(query.data.id);

  return (
    <section
      className="rounded-xl border border-border bg-card p-6 shadow-sm"
      role="alert"
    >
      <h1 className="text-xl font-semibold text-foreground">
        {query.isError
          ? "The result could not be loaded"
          : "No completed analysis was found"}
      </h1>
      <p className="mt-2 leading-7 text-muted-foreground">
        {query.isError
          ? "Check the connection, then try again."
          : "The server has no finished analysis for this case."}
      </p>
      <button
        type="button"
        onClick={() => void query.refetch()}
        className={`${buttonStyles.primary} mt-5`}
      >
        <FiRefreshCw aria-hidden="true" /> Try again
      </button>
    </section>
  );
}

/** The result of a case's newest finished analysis. */
export function CaseResultScreen({ caseId }: { caseId: string }) {
  return (
    <CaseLatestAnalysis caseId={caseId}>
      {(analysisId) => (
        <ResultScreen
          analysisId={analysisId}
          caseHref={CASE_ROUTES.details(caseId)}
        />
      )}
    </CaseLatestAnalysis>
  );
}
