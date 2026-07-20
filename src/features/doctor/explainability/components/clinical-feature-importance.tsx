"use client";

import dynamic from "next/dynamic";
import { HiOutlineChartBarSquare } from "react-icons/hi2";

import type { ClinicalFeatureImportanceItem } from "../types/explainability.types";
import { FeatureContributionTable } from "./feature-contribution-table";

const FeatureImportanceChart = dynamic(
  () =>
    import("./feature-importance-chart").then(
      (module) => module.FeatureImportanceChart,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-72 animate-pulse rounded-lg bg-muted motion-reduce:animate-none" />
    ),
  },
);

interface ClinicalFeatureImportanceProps {
  features: ClinicalFeatureImportanceItem[];
}

export function ClinicalFeatureImportance({
  features,
}: ClinicalFeatureImportanceProps) {
  return (
    <section aria-labelledby="clinical-importance-title" className="space-y-4">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
          <HiOutlineChartBarSquare aria-hidden="true" className="size-5" />
        </span>
        <div>
          <p className="text-sm font-medium text-primary">Clinical evidence</p>
          <h2
            id="clinical-importance-title"
            className="text-xl font-semibold text-foreground"
          >
            Feature importance and direction
          </h2>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">
            Importance indicates influence strength. Contribution shows whether
            a feature moved the model toward or away from the CHD outcome.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <FeatureImportanceChart features={features} />
      </div>
      <FeatureContributionTable features={features} />
    </section>
  );
}
