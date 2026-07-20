import { HiArrowLeft, HiOutlineCpuChip } from "react-icons/hi2";

import type { ExplainabilityData } from "../types/explainability.types";
import {
  formatExplainabilityDate,
  formatProbability,
} from "../utils/explainability.utils";

interface ExplainabilityHeaderProps {
  data: ExplainabilityData;
  onBack?: () => void;
}

export function ExplainabilityHeader({
  data,
  onBack,
}: ExplainabilityHeaderProps) {
  return (
    <header className="space-y-5">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <HiArrowLeft aria-hidden="true" className="size-4" />
          Back
        </button>
      ) : null}

      <div className="grid gap-5 rounded-2xl border border-border bg-card p-5 shadow-sm lg:grid-cols-[1fr_auto] lg:items-center sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span className="font-medium text-primary">Case {data.caseId}</span>
            <span aria-hidden="true">•</span>
            <span>{formatExplainabilityDate(data.generatedAt)}</span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Model explainability review
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
            Review the image attention, clinical feature contributions, and
            multimodal reasoning behind this decision-support result.
          </p>
        </div>

        <div className="min-w-[220px] rounded-xl border border-border bg-muted/35 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Model output
          </p>
          <p className="mt-2 text-lg font-semibold text-foreground">
            {data.predictionLabel}
          </p>
          <div className="mt-3 flex items-end justify-between gap-4">
            <span className="text-3xl font-semibold text-primary">
              {formatProbability(data.predictionProbability)}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <HiOutlineCpuChip aria-hidden="true" className="size-4" />
              {data.modelVersion}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
