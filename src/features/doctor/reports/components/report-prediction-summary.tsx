import { HiOutlineHeart, HiOutlineShieldCheck } from "react-icons/hi2";

import type { ReportPredictionSummaryData } from "../types/report.types";

interface ReportPredictionSummaryProps {
  data: ReportPredictionSummaryData;
}

export function ReportPredictionSummary({
  data,
}: ReportPredictionSummaryProps) {
  return (
    <section
      aria-labelledby="report-prediction-title"
      className="rounded-xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
          <HiOutlineHeart aria-hidden="true" className="size-5" />
        </span>
        <div>
          <p className="text-sm font-medium text-primary">Decision support</p>
          <h2
            id="report-prediction-title"
            className="text-lg font-semibold text-foreground"
          >
            Prediction summary
          </h2>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-border bg-muted/35 p-4">
        <div>
          <div>
            <p className="text-sm text-muted-foreground">Model result</p>
            <p className="mt-1 text-lg font-semibold text-foreground">
              {data.label}
            </p>
            {data.confidence !== undefined ? (
              <p className="mt-1 text-sm font-medium text-muted-foreground">
                Confidence {(data.confidence * 100).toFixed(1)}%
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-4 flex gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm leading-6 text-foreground">
        <HiOutlineShieldCheck
          aria-hidden="true"
          className="mt-0.5 size-5 shrink-0 text-primary"
        />
        <p>{data.recommendedAction}</p>
      </div>
    </section>
  );
}
