import Link from "next/link";
import { FiArrowLeft, FiCheckCircle, FiHash } from "react-icons/fi";
import type { AnalysisResult } from "@/features/results/types/result.types";
import { formatResultDate } from "@/features/results/utils/result.utils";
import {
  getCaseStatusBadgeClasses,
  getCaseStatusLabel,
} from "@/features/cases/utils/case-status.utils";

interface ResultHeaderProps {
  result: AnalysisResult;
  caseHref?: string;
}

export function ResultHeader({ result, caseHref }: ResultHeaderProps) {
  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-primary">
          <FiCheckCircle className="size-4" aria-hidden="true" />
          Analysis completed
        </div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Clinical decision-support result
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <FiHash className="size-4" aria-hidden="true" />
            {result.caseReference}
          </span>
          <span
            className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${getCaseStatusBadgeClasses("completed")}`}
          >
            {getCaseStatusLabel("completed")}
          </span>
          <span>Completed {formatResultDate(result.analysis.completedAt)}</span>
        </div>
      </div>
      {caseHref ? (
        <Link
          href={caseHref}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground shadow-sm outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <FiArrowLeft className="size-4" aria-hidden="true" />
          Back to case
        </Link>
      ) : null}
    </header>
  );
}
