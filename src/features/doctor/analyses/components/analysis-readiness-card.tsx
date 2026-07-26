"use client";

import { useState } from "react";
import { FiAlertCircle, FiCheckCircle, FiInfo } from "react-icons/fi";
import { AnalysisConfirmationDialog, type AnalysisEligibilityConfirmation } from "@/features/analyses/components/analysis-confirmation-dialog";
import { ReadinessChecklist } from "@/features/analyses/components/readiness-checklist";
import { RunAnalysisButton } from "@/features/analyses/components/run-analysis-button";
import type { AnalysisReadiness } from "@/features/analyses/types/analysis.types";

interface AnalysisReadinessCardProps {
  readiness: AnalysisReadiness;
  onStart: (confirmation: AnalysisEligibilityConfirmation) => Promise<void>;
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
  const [eligibility, setEligibility] = useState({ singletonPregnancyConfirmed: false, prenatalFetalCardiacExamConfirmed: false, acknowledgementAccepted: false });
  const eligibilityBlockers = [
    ...(eligibility.singletonPregnancyConfirmed ? [] : ["Singleton pregnancy is not confirmed." ]),
    ...(eligibility.prenatalFetalCardiacExamConfirmed ? [] : ["Prenatal fetal-cardiac examination is not confirmed."]),
    ...(eligibility.acknowledgementAccepted ? [] : ["Analysis acknowledgement is not accepted."]),
  ];
  const canRunAnalysis = readiness.ready && eligibilityBlockers.length === 0;

  async function handleConfirm() {
    try {
      await onStart({
        singletonPregnancyConfirmed: true,
        prenatalFetalCardiacExamConfirmed: true,
        acknowledgementAccepted: true,
      });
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
              canRunAnalysis
                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : "bg-amber-500/10 text-amber-700 dark:text-amber-300"
            }`}
          >
            {canRunAnalysis ? (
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
              {canRunAnalysis
                ? "Case is ready for analysis"
                : "Case needs attention"}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              {canRunAnalysis
                ? "Review the saved input summary, then confirm submission to the multimodal analysis workflow."
                : "Resolve the incomplete checks below before submitting this case."}
            </p>
          </div>
        </div>
        <RunAnalysisButton
          onClick={() => { if (canRunAnalysis) setConfirmationOpen(true); }}
          disabled={!canRunAnalysis}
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

      <fieldset className="mt-4 space-y-3 rounded-xl border border-border bg-muted/25 p-4" disabled={isStarting}>
        <legend className="px-1 text-sm font-semibold text-foreground">Eligibility and acknowledgement</legend>
        <label className="flex items-start gap-3 text-sm text-foreground"><input type="checkbox" checked={eligibility.singletonPregnancyConfirmed} onChange={(event) => setEligibility((current) => ({ ...current, singletonPregnancyConfirmed: event.target.checked }))} />I confirm this is a singleton pregnancy.</label>
        <label className="flex items-start gap-3 text-sm text-foreground"><input type="checkbox" checked={eligibility.prenatalFetalCardiacExamConfirmed} onChange={(event) => setEligibility((current) => ({ ...current, prenatalFetalCardiacExamConfirmed: event.target.checked }))} />I confirm the uploaded images are from a prenatal fetal-cardiac examination.</label>
        <label className="flex items-start gap-3 text-sm text-foreground"><input type="checkbox" checked={eligibility.acknowledgementAccepted} onChange={(event) => setEligibility((current) => ({ ...current, acknowledgementAccepted: event.target.checked }))} />I confirm that the submitted clinical information and fetal cardiac ultrasound images are appropriate for research decision-support analysis.</label>
      </fieldset>

      {eligibilityBlockers.length > 0 ? <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-destructive">{eligibilityBlockers.map((blocker) => <li key={blocker}>{blocker}</li>)}</ul> : null}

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
