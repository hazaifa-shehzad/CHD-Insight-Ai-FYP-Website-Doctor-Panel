"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import {
  FiArrowLeft,
  FiDownload,
  FiLoader,
  FiPrinter,
} from "react-icons/fi";
import { resultsApi } from "@/features/results/api/results.api";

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
  const [isDownloading, setIsDownloading] = useState(false);

  function printResult() {
    window.print();
  }

  async function downloadReport() {
    setIsDownloading(true);
    try {
      const report = await resultsApi.downloadReport(analysisId);
      const objectUrl = URL.createObjectURL(report);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = `${caseReference}-analysis-report.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
      toast.success("Report downloaded");
    } catch {
      toast.error("Report download failed", {
        description: "The protected report could not be downloaded.",
      });
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <section
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5 print:hidden"
      aria-label="Result actions"
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        {caseHref ? (
          <Link
            href={caseHref}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <FiArrowLeft className="size-4" aria-hidden="true" />
            Back to case
          </Link>
        ) : null}
        <button
          type="button"
          onClick={printResult}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <FiPrinter className="size-4" aria-hidden="true" />
          Print result
        </button>
      </div>
      {reportAvailable ? (
        <button
          type="button"
          onClick={() => void downloadReport()}
          disabled={isDownloading}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground outline-none transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isDownloading ? (
            <FiLoader
              className="size-4 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
          ) : (
            <FiDownload className="size-4" aria-hidden="true" />
          )}
          {isDownloading ? "Downloading…" : "Download report"}
        </button>
      ) : null}
    </section>
  );
}
