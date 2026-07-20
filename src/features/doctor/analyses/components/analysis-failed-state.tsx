"use client";

import { useState } from "react";
import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";
import { RetryAnalysisDialog } from "@/features/analyses/components/retry-analysis-dialog";
import { useRetryAnalysis } from "@/features/analyses/hooks/use-retry-analysis";
import type { Analysis } from "@/features/analyses/types/analysis.types";

interface AnalysisFailedStateProps {
  analysis: Analysis;
}

export function AnalysisFailedState({ analysis }: AnalysisFailedStateProps) {
  const [retryOpen, setRetryOpen] = useState(false);
  const retryMutation = useRetryAnalysis();

  async function handleRetry(reason?: string) {
    await retryMutation.mutateAsync({ analysisId: analysis.id, reason });
  }

  return (
    <section
      className="rounded-xl border border-destructive/20 bg-destructive/5 p-5 shadow-sm sm:p-6"
      aria-labelledby="analysis-failed-title"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
            <FiAlertCircle className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-destructive">
              Processing stopped
            </p>
            <h2 id="analysis-failed-title" className="mt-1 text-xl font-semibold text-foreground">
              The analysis could not be completed
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              {analysis.errorMessage ??
                "A recoverable processing error occurred. The saved case inputs remain unchanged."}
            </p>
            {analysis.errorCode ? (
              <p className="mt-3 text-xs font-medium text-muted-foreground">
                Reference: {analysis.errorCode}
              </p>
            ) : null}
          </div>
        </div>
        {analysis.canRetry ? (
          <button
            type="button"
            onClick={() => setRetryOpen(true)}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground outline-none transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto"
          >
            <FiRefreshCw className="size-4" aria-hidden="true" />
            Retry analysis
          </button>
        ) : null}
      </div>

      <RetryAnalysisDialog
        open={retryOpen}
        onOpenChange={setRetryOpen}
        analysisId={analysis.id}
        onConfirm={handleRetry}
        isSubmitting={retryMutation.isPending}
      />
    </section>
  );
}
