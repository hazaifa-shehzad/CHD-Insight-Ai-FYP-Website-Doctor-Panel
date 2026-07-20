"use client";

import CountUp from "react-countup";
import { motion, useReducedMotion } from "motion/react";
import { FiHeart, FiShield } from "react-icons/fi";
import {
  PREDICTION_DESCRIPTIONS,
  PREDICTION_LABELS,
} from "@/features/results/constants/result.constants";
import type { AnalysisResult } from "@/features/results/types/result.types";
import { confidenceToPercent } from "@/features/results/utils/confidence.utils";

interface PredictionResultCardProps {
  result: AnalysisResult;
}

export function PredictionResultCard({ result }: PredictionResultCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const isChd = result.prediction === "CHD";
  const confidence = confidenceToPercent(result.confidence);

  return (
    <motion.section
      className={`relative overflow-hidden rounded-xl border p-6 shadow-sm sm:p-8 ${
        isChd
          ? "border-amber-500/25 bg-amber-500/5"
          : "border-emerald-500/25 bg-emerald-500/5"
      }`}
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.32 }}
      aria-labelledby="prediction-result-title"
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <span
            className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${
              isChd
                ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
            }`}
          >
            {isChd ? (
              <FiHeart className="size-6" aria-hidden="true" />
            ) : (
              <FiShield className="size-6" aria-hidden="true" />
            )}
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Model prediction
            </p>
            <h2
              id="prediction-result-title"
              className="mt-2 text-2xl font-semibold text-foreground sm:text-3xl"
            >
              {PREDICTION_LABELS[result.prediction]}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
              {PREDICTION_DESCRIPTIONS[result.prediction]}
            </p>
          </div>
        </div>
        <div className="min-w-32 rounded-xl border border-border/80 bg-background/85 p-4 text-center shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Confidence
          </p>
          <p className="mt-1 text-3xl font-semibold tabular-nums text-foreground">
            <CountUp
              end={confidence}
              decimals={confidence % 1 === 0 ? 0 : 1}
              duration={shouldReduceMotion ? 0 : 1.1}
              suffix="%"
            />
          </p>
        </div>
      </div>
    </motion.section>
  );
}
