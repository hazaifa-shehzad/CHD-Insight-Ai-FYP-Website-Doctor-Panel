import { FiActivity, FiBarChart2 } from "react-icons/fi";

import { RESEARCH_SECTION_IDS } from "@/features/research/constants/research.constants";
import { evaluationMetrics } from "@/features/research/content";

export function EvaluationMetrics() {
  return (
    <section id={RESEARCH_SECTION_IDS.metrics} className="scroll-mt-24 border-y border-border bg-muted/30 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Evaluation framework</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Metrics selected for an imbalanced screening problem
            </h2>
            <p className="mt-5 leading-8 text-muted-foreground">
              No single metric is treated as sufficient. Discrimination, positive-class detection, false-positive burden, and confidence calibration are reviewed together.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <FiBarChart2 aria-hidden="true" className="text-primary" />
            Reported per fold and as an aggregate
          </div>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {evaluationMetrics.map((metric) => (
            <article key={metric.abbreviation} className="border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
                  <FiActivity aria-hidden="true" />
                  {metric.abbreviation}
                </span>
                <span className="border border-border bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                  {metric.priority}
                </span>
              </div>
              <h3 className="mt-5 font-semibold text-foreground">{metric.name}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{metric.purpose}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
