"use client";

import { HiOutlineDocumentPlus } from "react-icons/hi2";
import { toast } from "sonner";

import { useGenerateReport } from "../hooks/use-generate-report";
import type { Report } from "../types/report.types";
import { ReportGenerationProgress } from "./report-generation-progress";

interface GenerateReportButtonProps {
  analysisId: string;
  onGenerated?: (report: Report) => void;
  className?: string;
}

const defaultClassName =
  "inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto";

export function GenerateReportButton({
  analysisId,
  onGenerated,
  className = defaultClassName,
}: GenerateReportButtonProps) {
  const generate = useGenerateReport();

  const handleGenerate = async () => {
    try {
      const report = await generate.mutateAsync({ analysisId });
      toast.success("Clinical report generated");
      onGenerated?.(report);
    } catch {
      toast.error("The report could not be generated");
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => void handleGenerate()}
        disabled={generate.isPending || analysisId.trim().length === 0}
        className={className}
      >
        <HiOutlineDocumentPlus aria-hidden="true" className="size-4" />
        {generate.isPending ? "Generating…" : "Generate report"}
      </button>
      {generate.isPending ? (
        <ReportGenerationProgress compact />
      ) : null}
    </div>
  );
}
