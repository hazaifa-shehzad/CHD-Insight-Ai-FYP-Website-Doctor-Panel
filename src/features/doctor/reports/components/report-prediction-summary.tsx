import { HiOutlineShieldCheck } from "react-icons/hi2";

import {
  PREDICTION_DESCRIPTIONS,
  PREDICTION_LABELS,
} from "@/features/results/constants/result.constants";
import { formatModelScore } from "@/features/results/utils/result.utils";
import type { Report } from "../types/report.types";

export function ReportPredictionSummary({ report }: { report: Report }) {
  const { predictionScore, selectedThreshold, recommendedAction } =
    report.predictionSummary;
  const facts = [
    [
      "Model output score",
      formatModelScore(predictionScore, selectedThreshold),
    ],
    ["Decision threshold", String(selectedThreshold)],
    ["Ultrasound images used", String(report.clinicalSummary.imageIds.length)],
  ];

  return (
    <section
      aria-labelledby="report-prediction-title"
      className="rounded-xl border border-border bg-card p-5 shadow-sm"
    >
      <h2
        id="report-prediction-title"
        className="text-lg font-semibold text-foreground"
      >
        AI prediction
      </h2>

      <div className="mt-5 rounded-xl border border-border bg-muted/35 p-4">
        <p className="text-2xl font-semibold text-foreground">
          {PREDICTION_LABELS[report.result]}
        </p>
        <p className="mt-2 text-sm leading-6 text-foreground">
          {PREDICTION_DESCRIPTIONS[report.result]}
        </p>
        <dl className="mt-4 grid gap-4 border-t border-border pt-4 sm:grid-cols-3">
          {facts.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 font-semibold tabular-nums text-foreground wrap-anywhere">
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

      <div className="mt-4 flex gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm leading-6 text-foreground">
        <HiOutlineShieldCheck
          aria-hidden="true"
          className="mt-0.5 size-5 shrink-0 text-primary"
        />
        <p>{recommendedAction}</p>
      </div>
    </section>
  );
}
