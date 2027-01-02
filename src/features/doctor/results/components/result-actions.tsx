import Link from "next/link";
import { FiArrowLeft, FiMessageSquare } from "react-icons/fi";

import { buttonStyles } from "@/components/ui/button-styles";
import { CASE_ROUTES } from "@/features/cases/constants/case.constants";
import { AnalysisReportAction } from "@/features/reports/components/analysis-report-action";

interface ResultActionsProps {
  analysisId: string;
  caseId: string;
}

export function ResultActions({ analysisId, caseId }: ResultActionsProps) {
  const caseHref = CASE_ROUTES.details(caseId);

  return (
    <section
      className="rounded-xl border border-border bg-card p-6 shadow-sm sm:px-8 print:hidden"
      aria-labelledby="result-actions-title"
    >
      <h2
        id="result-actions-title"
        className="text-xl font-semibold text-foreground"
      >
        What to do next
      </h2>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start">
        <AnalysisReportAction key={analysisId} analysisId={analysisId} />
        <Link
          href={`${caseHref}/feedback?analysis=${encodeURIComponent(analysisId)}`}
          className={buttonStyles.secondary}
        >
          <FiMessageSquare aria-hidden="true" /> Submit feedback
        </Link>
        <Link href={caseHref} className={`${buttonStyles.quiet} lg:ml-auto`}>
          <FiArrowLeft aria-hidden="true" /> Return to case
        </Link>
      </div>
    </section>
  );
}
