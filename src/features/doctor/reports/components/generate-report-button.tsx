"use client";

import { useState } from "react";
import { HiOutlineDocumentPlus } from "react-icons/hi2";
import { toast } from "sonner";

import { useGenerateReport } from "../hooks/use-generate-report";
import type { Report } from "../types/report.types";
import { ReportGenerationProgress } from "./report-generation-progress";

interface GenerateReportButtonProps {
  analysisId: string;
  onGenerated?: (report: Report) => void;
}

export function GenerateReportButton({
  analysisId,
  onGenerated,
}: GenerateReportButtonProps) {
  const generate = useGenerateReport();
  const [progress, setProgress] = useState(0);

  const handleGenerate = async () => {
    setProgress(18);
    const progressTimer = window.setInterval(() => {
      setProgress((current) => Math.min(88, current + 14));
    }, 180);

    try {
      const report = await generate.mutateAsync({ analysisId });
      setProgress(100);
      toast.success("Clinical report generated");
      onGenerated?.(report);
    } catch {
      setProgress(0);
      toast.error("The report could not be generated");
    } finally {
      window.clearInterval(progressTimer);
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => void handleGenerate()}
        disabled={generate.isPending || analysisId.trim().length === 0}
        className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        <HiOutlineDocumentPlus aria-hidden="true" className="size-4" />
        {generate.isPending ? "Generating…" : "Generate report"}
      </button>
      {generate.isPending ? (
        <ReportGenerationProgress progress={progress} compact />
      ) : null}
    </div>
  );
}
