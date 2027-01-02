"use client";

import { useCaseAnalyses } from "@/features/analyses/hooks/use-latest-completed-analysis";
import { getAnalysisResultHref } from "@/features/analyses/utils/analysis-status.utils";
import { CASE_ROUTES } from "@/features/cases/constants/case.constants";
import {
  ResultMessage,
  ResultProblem,
  unfinishedAttempt,
} from "@/features/results/components/result-message";
import { ResultScreen } from "@/features/results/components/result-screen";
import { ResultSkeleton } from "@/features/results/components/result-skeleton";

/**
 * The result of a case's newest attempt. An older result is offered as a link
 * and never takes the place of an attempt that is running or has failed.
 */
export function CaseResultScreen({ caseId }: { caseId: string }) {
  const query = useCaseAnalyses(caseId);

  // Saved data from an earlier visit may miss a newer attempt.
  if (query.isPending || (query.isFetching && !query.isFetchedAfterMount))
    return <ResultSkeleton />;
  if (query.isError)
    return (
      <ResultProblem error={query.error} onRetry={() => void query.refetch()} />
    );

  const newest = query.data[0];
  if (!newest)
    return (
      <ResultMessage
        title="No result yet"
        description="A result appears here after an analysis of this case has finished."
        links={[
          {
            label: "Go to analyses",
            href: `${CASE_ROUTES.details(caseId)}/analysis`,
          },
        ]}
      />
    );
  if (newest.status === "COMPLETED")
    return <ResultScreen analysisId={newest.id} caseId={caseId} />;

  const earlier = query.data.find(({ status }) => status === "COMPLETED");
  const { title, description, link } = unfinishedAttempt(newest);
  return (
    <ResultMessage
      title={title}
      description={description}
      links={[
        link,
        ...(earlier
          ? [
              {
                label: `View the earlier result (attempt ${earlier.version})`,
                href: getAnalysisResultHref(earlier.id),
              },
            ]
          : []),
      ]}
    />
  );
}
