import { FiAlertCircle, FiInfo } from "react-icons/fi";
import {
  PREDICTION_DESCRIPTIONS,
  PREDICTION_LABELS,
} from "@/features/results/constants/result.constants";
import type { AnalysisResult } from "@/features/results/types/result.types";
import { ResultDisclaimer } from "@/features/results/components/result-disclaimer";
import {
  formatModelScore,
  formatResultDate,
} from "@/features/results/utils/result.utils";

interface PredictionResultCardProps {
  result: AnalysisResult;
  imageCount: number;
}

/** The answer, what it means, and its limits, together in one place. */
export function PredictionResultCard({
  result,
  imageCount,
}: PredictionResultCardProps) {
  const isChd = result.prediction === "CHD";
  const Icon = isChd ? FiAlertCircle : FiInfo;
  const { predictionScore, selectedThreshold } = result;
  const facts = [
    {
      label: "Model output score",
      value: formatModelScore(predictionScore, selectedThreshold),
    },
    { label: "Decision threshold", value: String(selectedThreshold) },
    { label: "Ultrasound images used", value: String(imageCount) },
    {
      label: "Completed",
      value: formatResultDate(result.analysis.completedAt),
    },
  ];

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
                ? "bg-destructive/10 text-destructive"
                : "bg-muted text-foreground"
            }`}
          >
            <Icon className="size-6" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[0.9375rem] font-semibold text-muted-foreground">
              AI prediction
            </p>
            <h2
              id="prediction-result-title"
              className="text-3xl font-semibold leading-tight tracking-[-0.02em] text-foreground sm:text-4xl"
            >
              {PREDICTION_LABELS[result.prediction]}
            </h2>
            <p className="mt-3 max-w-2xl text-[1.0625rem] leading-8 text-foreground">
              {PREDICTION_DESCRIPTIONS[result.prediction]}
            </p>
          </div>
        </div>
        <dl className="mt-6 grid gap-x-8 gap-y-4 border-t border-border pt-6 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(({ label, value }) => (
            <div key={label} className="min-w-0">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums text-foreground wrap-anywhere">
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          The score runs from 0 to 1. It is not a percentage chance of disease,
          a level of confidence or a measure of severity.
        </p>
      </div>
      <ResultDisclaimer text={result.disclaimer} />
    </section>
  );
}
