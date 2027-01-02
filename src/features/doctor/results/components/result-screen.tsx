"use client";

import { motion, useReducedMotion } from "motion/react";
import { CaseStepNavigation } from "@/features/cases/components/case-step-navigation";
import { PredictionResultCard } from "@/features/results/components/prediction-result-card";
import { ResultActions } from "@/features/results/components/result-actions";
import { ResultHeader } from "@/features/results/components/result-header";
import { ResultInputs } from "@/features/results/components/result-inputs";
import { ResultProblem } from "@/features/results/components/result-message";
import { ResultSkeleton } from "@/features/results/components/result-skeleton";
import { ResultTechnicalDetails } from "@/features/results/components/result-technical-details";
import { useAnalysisResult } from "@/features/results/hooks/use-analysis-result";

interface ResultScreenProps {
  analysisId: string;
  /** When given, the analysis must belong to this case. */
  caseId?: string;
  /** Show the case steps, for pages without the case navigation. */
  showSteps?: boolean;
}

/** The result of exactly this analysis, or a reason why there is none. */
export function ResultScreen({
  analysisId,
  caseId,
  showSteps = false,
}: ResultScreenProps) {
  const shouldReduceMotion = useReducedMotion();
  const query = useAnalysisResult(analysisId, caseId);

  if (query.isPending || (query.isError && query.isFetching))
    return <ResultSkeleton />;
  if (query.isError)
    return (
      <ResultProblem error={query.error} onRetry={() => void query.refetch()} />
    );

  const { result, inputs, version } = query.data;

  return (
    <>
      {showSteps ? (
        <CaseStepNavigation caseId={result.caseId} activeStep="result" />
      ) : null}
      <motion.div
        className="space-y-6"
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.28 }}
      >
        <ResultHeader result={result} />
        <PredictionResultCard
          result={result}
          imageCount={inputs.ultrasoundImageIds.length}
        />
        <ResultActions
          analysisId={result.analysisId}
          caseId={result.caseId}
        />
        <ResultInputs caseId={result.caseId} inputs={inputs} />
        <ResultTechnicalDetails result={result} version={version} />
      </motion.div>
    </>
  );
}
