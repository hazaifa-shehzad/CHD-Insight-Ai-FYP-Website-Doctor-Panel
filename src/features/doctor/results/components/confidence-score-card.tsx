"use client";

import CountUp from "react-countup";
import { useReducedMotion } from "motion/react";
import { FiBarChart2 } from "react-icons/fi";
import { confidenceToPercent, getConfidenceBand, getConfidenceBandLabel } from "@/features/results/utils/confidence.utils";

interface ConfidenceScoreCardProps {
  confidence: number;
}

export function ConfidenceScoreCard({ confidence }: ConfidenceScoreCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const percentage = confidenceToPercent(confidence);
  const band = getConfidenceBand(confidence);

  return (
    <section
      className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
      aria-labelledby="confidence-score-title"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <FiBarChart2 className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="confidence-score-title" className="text-lg font-semibold text-foreground">
              Confidence score
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {getConfidenceBandLabel(band)}
            </p>
          </div>
        </div>
        <p className="text-3xl font-semibold tabular-nums text-foreground">
          <CountUp
            end={percentage}
            decimals={percentage % 1 === 0 ? 0 : 1}
            duration={shouldReduceMotion ? 0 : 1}
            suffix="%"
          />
        </p>
      </div>
      <div className="mt-6 h-2.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Model confidence" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentage}>
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-700 motion-reduce:transition-none"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <p className="mt-4 text-xs leading-5 text-muted-foreground">
        Confidence reflects the model output for this saved input snapshot. It is not the probability of a confirmed clinical diagnosis.
      </p>
    </section>
  );
}
