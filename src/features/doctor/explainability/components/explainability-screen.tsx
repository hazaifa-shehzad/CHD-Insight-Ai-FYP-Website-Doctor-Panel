"use client";

import { motion, useReducedMotion } from "motion/react";
import { HiArrowPath, HiOutlineExclamationCircle } from "react-icons/hi2";

import { useExplainability } from "../hooks/use-explainability";
import type {
  ExplainabilityMethod,
  ExplainabilityScreenProps,
} from "../types/explainability.types";
import { ClinicalFeatureImportance } from "./clinical-feature-importance";
import { ExplainabilityHeader } from "./explainability-header";
import { ExplainabilityLimitations } from "./explainability-limitations";
import { ExplainabilityMethodCard } from "./explainability-method-card";
import { ExplainabilitySkeleton } from "./explainability-skeleton";
import { ExplanationSummary } from "./explanation-summary";
import { ImageAttentionSummary } from "./image-attention-summary";
import { ImageComparisonViewer } from "./image-comparison-viewer";

export function ExplainabilityScreen({
  analysisId,
  onBack,
}: ExplainabilityScreenProps) {
  const prefersReducedMotion = useReducedMotion();
  const query = useExplainability(analysisId);

  if (query.isPending) {
    return <ExplainabilitySkeleton />;
  }

  if (query.isError || !query.data) {
    return (
      <section className="rounded-xl border border-destructive/25 bg-destructive/5 p-6 text-center">
        <HiOutlineExclamationCircle
          aria-hidden="true"
          className="mx-auto size-8 text-destructive"
        />
        <h1 className="mt-3 text-lg font-semibold text-foreground">
          Explainability data could not be loaded
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Check the analysis identifier or try the request again.
        </p>
        <button
          type="button"
          onClick={() => void query.refetch()}
          className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <HiArrowPath aria-hidden="true" className="size-4" />
          Retry
        </button>
      </section>
    );
  }

  const data = query.data;
  const reveal = prefersReducedMotion
    ? undefined
    : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 } };

  return (
    <main className="space-y-8 pb-10">
      <motion.div {...reveal} transition={{ duration: 0.35 }}>
        <ExplainabilityHeader data={data} onBack={onBack} />
      </motion.div>

      <motion.div {...reveal} transition={{ duration: 0.35, delay: 0.05 }}>
        <ImageComparisonViewer
          originalImage={data.originalImage}
          heatmapImage={data.heatmapImage}
        />
      </motion.div>

      <motion.div
        {...reveal}
        transition={{ duration: 0.35, delay: 0.1 }}
        className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]"
      >
        <ImageAttentionSummary regions={data.attentionRegions} />
        <ExplanationSummary summary={data.summary} />
      </motion.div>

      <motion.div {...reveal} transition={{ duration: 0.35, delay: 0.15 }}>
        <ClinicalFeatureImportance features={data.clinicalFeatures} />
      </motion.div>

      <motion.section
        {...reveal}
        transition={{ duration: 0.35, delay: 0.2 }}
        aria-labelledby="methods-title"
        className="space-y-4"
      >
        <div>
          <p className="text-sm font-medium text-primary">Methodology</p>
          <h2
            id="methods-title"
            className="text-xl font-semibold text-foreground"
          >
            Explanation methods used
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {data.methods.map((method: ExplainabilityMethod) => (
            <ExplainabilityMethodCard key={method.id} method={method} />
          ))}
        </div>
      </motion.section>

      <motion.div {...reveal} transition={{ duration: 0.35, delay: 0.25 }}>
        <ExplainabilityLimitations limitations={data.limitations} />
      </motion.div>
    </main>
  );
}
