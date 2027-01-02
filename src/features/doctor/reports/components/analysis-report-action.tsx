"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import {
  HiArrowPath,
  HiOutlineDocumentPlus,
  HiOutlineDocumentText,
} from "react-icons/hi2";
import { toast } from "sonner";

import { buttonStyles } from "@/components/ui/button-styles";
import { uncertainWrite } from "@/features/cases/utils/case-errors";
import { useGenerateReport } from "../hooks/use-generate-report";
import { useAnalysisReport } from "../hooks/use-report";
import { getReportHref, reportWriteError } from "../utils/report.utils";
import { ReportGenerationProgress } from "./report-generation-progress";

/**
 * Opens the saved report of this analysis, or makes it when there is none.
 * Making a report is only offered after the server has confirmed that none exists.
 */
export function AnalysisReportAction({ analysisId }: { analysisId: string }) {
  const router = useRouter();
  const saved = useAnalysisReport(analysisId);
  const generate = useGenerateReport(analysisId);
  const sending = useRef(false);

  const handleGenerate = () => {
    if (sending.current) return;
    sending.current = true;
    generate.mutate(undefined, {
      onSuccess: ({ report, reused }) => {
        toast.success(
          reused ? "This analysis already had a report" : "Report generated",
        );
        router.push(getReportHref(report.id));
      },
      onSettled: () => {
        sending.current = false;
      },
    });
  };

  if (generate.isPending)
    return (
      <div className="w-full sm:w-64">
        <ReportGenerationProgress compact label="Generating report…" />
      </div>
    );

  if (saved.isPending)
    return (
      <button type="button" disabled className={buttonStyles.primary}>
        Checking for a report…
      </button>
    );

  if (saved.isError)
    return (
      <div className="max-w-sm space-y-2" role="alert">
        <button
          type="button"
          onClick={() => void saved.refetch()}
          disabled={saved.isFetching}
          className={buttonStyles.secondary}
        >
          <HiArrowPath aria-hidden="true" className="size-4" />
          {saved.isFetching ? "Checking…" : "Check for a report again"}
        </button>
        <p className="text-sm leading-6 text-muted-foreground">
          {generate.isError
            ? "The request may have reached the server. Check for the report before you make another one."
            : "The reports of this analysis could not be loaded."}
        </p>
      </div>
    );

  if (saved.data)
    return (
      <div className="max-w-sm space-y-2">
        <Link
          href={getReportHref(saved.data.id)}
          className={buttonStyles.primary}
        >
          <HiOutlineDocumentText aria-hidden="true" className="size-4" />
          View generated report
        </Link>
        {generate.isError && uncertainWrite(generate.error) ? (
          <p role="status" className="text-sm leading-6 text-muted-foreground">
            The connection was interrupted, but this analysis has a saved
            report.
          </p>
        ) : null}
      </div>
    );

  return (
    <div className="max-w-sm space-y-2">
      <button
        type="button"
        onClick={handleGenerate}
        className={`${buttonStyles.primary} w-full sm:w-auto`}
      >
        <HiOutlineDocumentPlus aria-hidden="true" className="size-4" />
        Generate report
      </button>
      {generate.isError ? (
        <p role="alert" className="text-sm leading-6 text-destructive">
          {reportWriteError(generate.error)}
        </p>
      ) : null}
    </div>
  );
}
