"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FiArrowLeft,
  FiFileText,
  FiMessageSquare,
  FiSearch,
} from "react-icons/fi";

import { GenerateReportButton } from "@/features/doctor/reports/components/generate-report-button";

interface ResultActionsProps {
  analysisId: string;
  caseReference: string;
  caseHref?: string;
  reportAvailable: boolean;
}

export function ResultActions({
  analysisId,
  caseReference,
  caseHref,
  reportAvailable,
}: ResultActionsProps) {
  const router = useRouter();
  const caseId = caseHref?.split("/").filter(Boolean).pop();

  return (
    <section
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5 print:hidden"
      aria-label="Result actions"
    >
      <div>
        <p className="font-semibold text-foreground">Next clinical actions</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {caseReference} remains linked to this finalized analysis.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {caseHref ? (
          <Link
            href={caseHref}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm font-semibold"
          >
            <FiArrowLeft aria-hidden="true" /> Return to case
          </Link>
        ) : null}
        <Link
          href={`/doctor/analyses/${encodeURIComponent(analysisId)}/explainability`}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm font-semibold"
        >
          <FiSearch aria-hidden="true" /> View explainability
        </Link>
        {caseId ? (
          <Link
            href={`/doctor/cases/${encodeURIComponent(caseId)}/feedback`}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm font-semibold"
          >
            <FiMessageSquare aria-hidden="true" /> Submit feedback
          </Link>
        ) : null}
        {reportAvailable ? (
          <Link
            href="/doctor/reports"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm font-semibold"
          >
            <FiFileText aria-hidden="true" /> View generated report
          </Link>
        ) : (
          <GenerateReportButton
            analysisId={analysisId}
            onGenerated={(report) =>
              router.push(
                `/doctor/reports/${encodeURIComponent(report.reportId)}`,
              )
            }
          />
        )}
      </div>
    </section>
  );
}
