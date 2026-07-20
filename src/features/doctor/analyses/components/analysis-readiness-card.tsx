"use client";

import { useState } from "react";
import { FiAlertCircle, FiCheckCircle, FiInfo } from "react-icons/fi";
import { AnalysisConfirmationDialog } from "@/features/analyses/components/analysis-confirmation-dialog";
import { ReadinessChecklist } from "@/features/analyses/components/readiness-checklist";
import { RunAnalysisButton } from "@/features/analyses/components/run-analysis-button";
import type { AnalysisReadiness } from "@/features/analyses/types/analysis.types";

interface AnalysisReadinessCardProps {
  readiness: AnalysisReadiness;
  onStart: () => Promise<void>;
  isStarting?: boolean;
  errorMessage?: string;
}

export function AnalysisReadinessCard({
  readiness,
  onStart,
  isStarting = false,
  errorMessage,
}: AnalysisReadinessCardProps) {
  const [confirmationOpen, setConfirmationOpen] = useState(false);

  async function handleConfirm() {
    try {
      await onStart();
      setConfirmationOpen(false);
    } catch {
      setConfirmationOpen(true);
    }
  }

  return (
    <section
      className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
      aria-labelledby="analysis-readiness-title"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span
            className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
              readiness.ready
                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : "bg-amber-500/10 text-amber-700 dark:text-amber-300"
            }`}
          >
            {readiness.ready ? (
              <FiCheckCircle className="size-5" aria-hidden="true" />
            ) : (
              <FiAlertCircle className="size-5" aria-hidden="true" />
            )}
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              Pre-analysis validation
            </p>
            <h2
              id="analysis-readiness-title"
              className="mt-1 text-xl font-semibold text-foreground"
            >
              {readiness.ready
                ? "Case is ready for analysis"
                : "Case needs attention"}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              {readiness.ready
                ? "Review the saved input summary, then confirm submission to the multimodal analysis workflow."
                : "Resolve the incomplete checks below before submitting this case."}
            </p>
          </div>
        </div>
        <RunAnalysisButton
          onClick={() => setConfirmationOpen(true)}
          disabled={!readiness.ready}
          isLoading={isStarting}
          className="w-full sm:w-auto"
        />
      </div>

      <div className="mt-6 rounded-xl border border-border bg-background p-4 sm:p-5">
        <ReadinessChecklist items={readiness.items} />
      </div>

      {readiness.blockers.length > 0 ? (
        <div className="mt-4 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          <p className="font-semibold">Required corrections</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {readiness.blockers.map((blocker) => (
              <li key={blocker}>{blocker}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {readiness.warnings.length > 0 ? (
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-primary/15 bg-primary/5 p-4 text-sm text-muted-foreground">
          <FiInfo className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <div>
            {readiness.warnings.map((warning) => (
              <p key={warning} className="leading-5">
                {warning}
              </p>
            ))}
          </div>
        </div>
      ) : null}

      {errorMessage ? (
        <p className="mt-4 text-sm font-medium text-destructive" role="alert">
          {errorMessage}
        </p>
      ) : null}

      <AnalysisConfirmationDialog
        open={confirmationOpen}
        onOpenChange={setConfirmationOpen}
        onConfirm={handleConfirm}
        isSubmitting={isStarting}
        caseReference={readiness.caseReference}
      />
    </section>
  );
}
