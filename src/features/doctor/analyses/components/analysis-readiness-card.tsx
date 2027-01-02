"use client";

import Link from "next/link";
import { useState } from "react";
import { startAnalysisInputSchema } from "../schemas/analysis.schema";
import { FiArrowLeft } from "react-icons/fi";
import { buttonStyles } from "@/components/ui/button-styles";
import {
  AnalysisConfirmationDialog,
  type AnalysisEligibilityConfirmation,
} from "@/features/analyses/components/analysis-confirmation-dialog";
import { ReadinessChecklist } from "@/features/analyses/components/readiness-checklist";
import { RunAnalysisButton } from "@/features/analyses/components/run-analysis-button";
import type { AnalysisReadiness } from "@/features/analyses/types/analysis.types";
import { CaseActionBar } from "@/features/cases/components/case-action-bar";

interface AnalysisReadinessCardProps {
  readiness: AnalysisReadiness;
  onStart: (confirmation: AnalysisEligibilityConfirmation) => Promise<void>;
  disabled?: boolean;
  isStarting?: boolean;
  errorMessage?: string;
  backHref?: string;
}

const confirmationSchema = startAnalysisInputSchema.omit({ caseId: true });
const answer = (value: boolean | null) =>
  value === null ? "Unanswered" : value ? "Yes" : "No";
const STATEMENTS = [
  {
    key: "singletonPregnancyConfirmed",
    label: "I confirm this is a singleton pregnancy.",
  },
  {
    key: "prenatalFetalCardiacExamConfirmed",
    label:
      "I confirm the uploaded images are from a prenatal fetal-cardiac examination.",
  },
  {
    key: "acknowledgementAccepted",
    label:
      "I confirm that the submitted clinical information and fetal cardiac ultrasound images are appropriate for research decision-support analysis.",
  },
] as const;

export function AnalysisReadinessCard({
  readiness,
  onStart,
  disabled,
  isStarting = false,
  errorMessage,
  backHref,
}: AnalysisReadinessCardProps) {
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [eligibility, setEligibility] = useState({
    singletonPregnancyConfirmed: false,
    prenatalFetalCardiacExamConfirmed: false,
    acknowledgementAccepted: false,
  });
  const statementsLeft = Object.values(eligibility).filter(
    (isConfirmed) => !isConfirmed,
  ).length;
  const canRunAnalysis =
    readiness.ready &&
    !!readiness.reviewVersion &&
    statementsLeft === 0 &&
    !isStarting &&
    !disabled;
  const checks = readiness.items;

  const hint = !readiness.ready
    ? "Fix the items that need attention before you run the analysis."
    : statementsLeft > 0
      ? `Tick the ${statementsLeft === 3 ? "three statements" : statementsLeft === 2 ? "two statements" : "one statement"} left to run the analysis.`
      : "Everything is ready.";

  async function handleConfirm() {
    if (!canRunAnalysis) return;
    try {
      await onStart(confirmationSchema.parse(eligibility));
    } finally {
      setConfirmationOpen(false);
    }
  }

  return (
    <>
      <section
        className="grid gap-x-12 gap-y-7 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-7 xl:grid-cols-[20rem_minmax(0,1fr)]"
        aria-labelledby="analysis-readiness-title"
      >
        <div>
          <h2
            id="analysis-readiness-title"
            className="text-xl font-semibold text-foreground"
          >
            Before you run the analysis
          </h2>
          <div className="mt-5">
            <ReadinessChecklist items={checks} />
          </div>
        </div>

        <div className="min-w-0">
          {readiness.blockers.length > 0 ? (
            <div className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-[0.9375rem] leading-6 text-red-800">
              <p className="font-semibold">Fix these first</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {readiness.blockers.map((blocker) => (
                  <li key={blocker}>
                    {blocker}{" "}
                    {blocker.includes("approved source-format CARDIUM") &&
                      "A saved form still needs separate research verification. Only an authorized research operator can approve the source record."}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <p className="mb-3 text-sm text-muted-foreground">
            Saved eligibility · Singleton pregnancy{" "}
            {answer(readiness.eligibility.singletonPregnancyConfirmed)} ·
            Prenatal fetal cardiac examination{" "}
            {answer(readiness.eligibility.prenatalFetalCardiacExamConfirmed)}
          </p>
          <fieldset disabled={disabled || isStarting || !readiness.ready}>
            <legend className="font-semibold text-foreground">
              Tick each statement to confirm it
            </legend>
            <div className="mt-3 space-y-2.5">
              {STATEMENTS.map(({ key, label }) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-start gap-3.5 rounded-lg border border-input p-4 leading-6 text-foreground transition-colors hover:border-primary has-checked:border-primary has-checked:bg-primary/5"
                >
                  <input
                    type="checkbox"
                    className="mt-0.5 size-5 shrink-0 accent-primary"
                    checked={eligibility[key]}
                    onChange={(event) =>
                      setEligibility((current) => ({
                        ...current,
                        [key]: event.target.checked,
                      }))
                    }
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          {readiness.warnings.map((warning) => (
            <p
              key={warning}
              className="mt-4 text-[0.9375rem] leading-6 text-muted-foreground"
            >
              {warning}
            </p>
          ))}

          {errorMessage ? (
            <p
              className="mt-4 text-[0.9375rem] font-semibold text-destructive"
              role="alert"
            >
              {errorMessage}
            </p>
          ) : null}
        </div>
      </section>

      <CaseActionBar
        hint={hint}
        back={
          backHref ? (
            <Link href={backHref} className={buttonStyles.quiet}>
              <FiArrowLeft aria-hidden="true" /> Back to uploads
            </Link>
          ) : null
        }
      >
        <RunAnalysisButton
          onClick={() => {
            if (canRunAnalysis) setConfirmationOpen(true);
          }}
          disabled={!canRunAnalysis}
          isLoading={isStarting}
        />
      </CaseActionBar>

      <AnalysisConfirmationDialog
        open={confirmationOpen && (!disabled || isStarting)}
        onOpenChange={setConfirmationOpen}
        onConfirm={handleConfirm}
        isSubmitting={isStarting}
        caseReference={readiness.caseReference}
      />
    </>
  );
}
