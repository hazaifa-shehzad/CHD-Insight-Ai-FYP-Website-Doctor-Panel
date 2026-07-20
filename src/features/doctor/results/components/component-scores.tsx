"use client";

import CountUp from "react-countup";
import { useReducedMotion } from "motion/react";
import { FiActivity, FiFileText, FiImage } from "react-icons/fi";
import type { IconType } from "react-icons";
import type { ComponentScore, ComponentScoreKey } from "@/features/results/types/result.types";
import { confidenceToPercent } from "@/features/results/utils/confidence.utils";

interface ComponentScoresProps {
  scores: ComponentScore[];
}

const scoreIcons: Record<ComponentScoreKey, IconType> = {
  IMAGE: FiImage,
  CLINICAL: FiFileText,
  FUSION: FiActivity,
};

export function ComponentScores({ scores }: ComponentScoresProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6" aria-labelledby="component-scores-title">
      <div>
        <h2 id="component-scores-title" className="text-lg font-semibold text-foreground">
          Component scores
        </h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Separate scores are shown only when returned as validated model outputs.
        </p>
      </div>
      {scores.length > 0 ? (
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {scores.map((score) => {
          const ScoreIcon = scoreIcons[score.key];
          const percentage = confidenceToPercent(score.score);

          return (
            <article key={score.key} className="rounded-xl border border-border bg-muted/25 p-4">
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <ScoreIcon className="size-4" aria-hidden="true" />
                </span>
                <span className="text-xl font-semibold tabular-nums text-foreground">
                  <CountUp
                    end={percentage}
                    decimals={percentage % 1 === 0 ? 0 : 1}
                    duration={shouldReduceMotion ? 0 : 0.9}
                    suffix="%"
                  />
                </span>
              </div>
              <h3 className="mt-4 text-sm font-semibold text-foreground">{score.label}</h3>
              <p className="mt-1.5 text-xs leading-5 text-muted-foreground">{score.description}</p>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: `${percentage}%` }} />
              </div>
            </article>
          );
          })}
        </div>
      ) : (
        <p className="mt-6 rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
          Separate component scores were not returned for this model version.
        </p>
      )}
    </section>
  );
}
