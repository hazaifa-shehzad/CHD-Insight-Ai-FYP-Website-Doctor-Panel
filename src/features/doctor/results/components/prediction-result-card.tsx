import { FiAlertCircle, FiCheckCircle } from "react-icons/fi";
import {
  PREDICTION_DESCRIPTIONS,
  PREDICTION_LABELS,
} from "@/features/results/constants/result.constants";
import type { AnalysisResult } from "@/features/results/types/result.types";
import { ResultDisclaimer } from "@/features/results/components/result-disclaimer";

interface PredictionResultCardProps {
  result: AnalysisResult;
}

/** The answer, what it means, and its limits, together in one place. */
export function PredictionResultCard({ result }: PredictionResultCardProps) {
  const isChd = result.prediction === "CHD";
  const Icon = isChd ? FiAlertCircle : FiCheckCircle;

  return (
    <section
      className="overflow-hidden rounded-xl border border-border bg-card shadow-sm"
      aria-labelledby="prediction-result-title"
    >
      <div className="p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <span
            className={`grid size-12 shrink-0 place-items-center rounded-full ${
              isChd
                ? "bg-red-50 text-destructive"
                : "bg-emerald-50 text-emerald-800"
            }`}
          >
            <Icon className="size-6" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="prediction-result-title"
              className="text-3xl font-semibold leading-tight tracking-[-0.02em] text-foreground sm:text-4xl"
            >
              {PREDICTION_LABELS[result.prediction]}
            </h2>
            <p className="mt-3 max-w-2xl text-[1.0625rem] leading-8 text-foreground">
              {PREDICTION_DESCRIPTIONS[result.prediction]}
            </p>
            {result.confidence !== undefined ? (
              <p className="mt-3 text-lg font-semibold text-foreground">
                Confidence {(result.confidence * 100).toFixed(1)}%
              </p>
            ) : null}
            {result.explanationSummary ? (
              <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
                {result.explanationSummary}
              </p>
            ) : null}
          </div>
        </div>
      </div>
      <ResultDisclaimer />
    </section>
  );
}
