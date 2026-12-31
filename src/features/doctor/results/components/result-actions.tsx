"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FiArrowLeft,
  FiFileText,
  FiMessageSquare,
  FiSearch,
} from "react-icons/fi";

import { buttonStyles } from "@/components/ui/button-styles";
import { GenerateReportButton } from "@/features/doctor/reports/components/generate-report-button";

interface ResultActionsProps {
  analysisId: string;
  caseHref?: string;
  reportAvailable: boolean;
}

export function ResultActions({
  analysisId,
  caseHref,
  reportAvailable,
}: ResultActionsProps) {
  const router = useRouter();
  const caseId = caseHref?.split("/").filter(Boolean).pop();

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
        <Link
          href={`/doctor/analyses/${encodeURIComponent(analysisId)}/explainability`}
          className={buttonStyles.primary}
        >
          <FiSearch aria-hidden="true" /> View explainability
        </Link>
        {reportAvailable ? (
          <Link href="/doctor/reports" className={buttonStyles.secondary}>
            <FiFileText aria-hidden="true" /> View generated report
          </Link>
        ) : (
          <GenerateReportButton
            analysisId={analysisId}
            className={`${buttonStyles.secondary} w-full sm:w-auto`}
            onGenerated={(report) =>
              router.push(
                `/doctor/reports/${encodeURIComponent(report.reportId)}`,
              )
            }
          />
        )}
        {caseId ? (
          <Link
            href={`/doctor/cases/${encodeURIComponent(caseId)}/feedback`}
            className={buttonStyles.secondary}
          >
            <FiMessageSquare aria-hidden="true" /> Submit feedback
          </Link>
        ) : null}
        {caseHref ? (
          <Link
            href={caseHref}
            className={`${buttonStyles.quiet} lg:ml-auto`}
          >
            <FiArrowLeft aria-hidden="true" /> Return to case
          </Link>
        ) : null}
      </div>
    </section>
  );
}
