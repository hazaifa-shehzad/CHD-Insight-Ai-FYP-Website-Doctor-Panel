"use client";

import { motion, useReducedMotion } from "motion/react";
import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";
import { AnalysisInformation } from "@/features/results/components/analysis-information";
import { ChdClassCard } from "@/features/results/components/chd-class-card";
import { ComponentScores } from "@/features/results/components/component-scores";
import { ConfidenceScoreCard } from "@/features/results/components/confidence-score-card";
import { ModelInformationCard } from "@/features/results/components/model-information-card";
import { PredictionResultCard } from "@/features/results/components/prediction-result-card";
import { ResultActions } from "@/features/results/components/result-actions";
import { ResultDisclaimer } from "@/features/results/components/result-disclaimer";
import { ResultHeader } from "@/features/results/components/result-header";
import { ResultSkeleton } from "@/features/results/components/result-skeleton";
import { RiskIndicator } from "@/features/results/components/risk-indicator";
import { useAnalysisResult } from "@/features/results/hooks/use-analysis-result";

interface ResultScreenProps {
  analysisId: string;
  caseHref?: string;
}

export function ResultScreen({ analysisId, caseHref }: ResultScreenProps) {
  const shouldReduceMotion = useReducedMotion();
  const resultQuery = useAnalysisResult(analysisId);

  if (resultQuery.isLoading) {
    return <ResultSkeleton />;
  }

  if (resultQuery.isError || !resultQuery.data) {
    return (
      <section
        className="rounded-xl border border-destructive/20 bg-destructive/5 p-6"
        role="alert"
      >
        <div className="flex items-start gap-3">
          <FiAlertCircle
            className="mt-0.5 size-5 shrink-0 text-destructive"
            aria-hidden="true"
          />
          <div>
            <h1 className="text-xl font-semibold text-foreground">
              Result is unavailable
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              The completed result could not be retrieved. Refresh the protected result record.
            </p>
            <button
              type="button"
              onClick={() => void resultQuery.refetch()}
              className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <FiRefreshCw className="size-4" aria-hidden="true" />
              Refresh result
            </button>
          </div>
        </div>
      </section>
    );
  }

  const result = resultQuery.data;
  const resolvedCaseHref =
    caseHref ?? `/doctor/cases/${encodeURIComponent(result.caseId)}`;

  return (
    <motion.main
      className="space-y-6"
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.28 }}
    >
      <ResultHeader result={result} caseHref={resolvedCaseHref} />
      <PredictionResultCard result={result} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.65fr)]">
        <div className="space-y-6">
          {result.prediction === "CHD" && result.chdClass ? (
            <ChdClassCard chdClass={result.chdClass} />
          ) : null}
          <ComponentScores scores={result.componentScores} />
          {result.explanationSummary ? (
            <section className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6" aria-labelledby="explanation-summary-title">
              <h2 id="explanation-summary-title" className="text-lg font-semibold text-foreground">
                Interpretation context
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {result.explanationSummary}
              </p>
            </section>
          ) : null}
          <ModelInformationCard model={result.model} />
        </div>

        <div className="space-y-6">
          <ConfidenceScoreCard confidence={result.confidence} />
          <RiskIndicator riskLevel={result.riskLevel} />
          <AnalysisInformation
            analysis={result.analysis}
            analysisId={result.analysisId}
          />
        </div>
      </div>

      <ResultDisclaimer />
      <ResultActions
        analysisId={result.analysisId}
        caseReference={result.caseReference}
        caseHref={resolvedCaseHref}
        reportAvailable={result.reportAvailable}
      />
    </motion.main>
  );
}
