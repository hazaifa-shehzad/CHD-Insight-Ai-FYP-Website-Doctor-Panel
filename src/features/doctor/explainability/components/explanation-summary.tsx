import {
  HiCheckCircle,
  HiOutlineDocumentText,
  HiOutlineShieldExclamation,
} from "react-icons/hi2";

import type { ExplanationNarrative } from "../types/explainability.types";

interface ExplanationSummaryProps {
  summary: ExplanationNarrative;
}

export function ExplanationSummary({ summary }: ExplanationSummaryProps) {
  return (
    <section
      aria-labelledby="explanation-summary-title"
      className="rounded-xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
          <HiOutlineDocumentText aria-hidden="true" className="size-5" />
        </span>
        <div>
          <p className="text-sm font-medium text-primary">
            Integrated explanation
          </p>
          <h2
            id="explanation-summary-title"
            className="text-xl font-semibold text-foreground"
          >
            {summary.headline}
          </h2>
        </div>
      </div>

      <p className="mt-5 text-sm leading-7 text-muted-foreground">
        {summary.narrative}
      </p>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-muted/35 p-4">
          <h3 className="flex items-center gap-2 font-medium text-foreground">
            <HiCheckCircle aria-hidden="true" className="size-5 text-primary" />
            Supporting signals
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {summary.supportingSignals.map((signal) => (
              <li key={signal} className="flex gap-2">
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                />
                <span>{signal}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-border bg-muted/35 p-4">
          <h3 className="flex items-center gap-2 font-medium text-foreground">
            <HiOutlineShieldExclamation
              aria-hidden="true"
              className="size-5 text-muted-foreground"
            />
            Counter signals
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {summary.counterSignals.map((signal) => (
              <li key={signal} className="flex gap-2">
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-muted-foreground"
                />
                <span>{signal}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 rounded-lg border border-amber-500/20 bg-amber-500/5 p-4 text-sm leading-6 text-amber-900 dark:text-amber-100">
        {summary.confidenceContext}
      </div>
    </section>
  );
}
