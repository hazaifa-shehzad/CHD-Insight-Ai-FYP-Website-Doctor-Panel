import { HiOutlineMapPin } from "react-icons/hi2";

import type { AttentionRegion } from "../types/explainability.types";
import { formatProbability } from "../utils/explainability.utils";

interface ImageAttentionSummaryProps {
  regions: AttentionRegion[];
}

export function ImageAttentionSummary({ regions }: ImageAttentionSummaryProps) {
  return (
    <section
      aria-labelledby="attention-summary-title"
      className="rounded-xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="mb-5 flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
          <HiOutlineMapPin aria-hidden="true" className="size-5" />
        </span>
        <div>
          <p className="text-sm font-medium text-primary">Regional attention</p>
          <h2
            id="attention-summary-title"
            className="text-lg font-semibold text-foreground"
          >
            Areas that influenced the image branch
          </h2>
        </div>
      </div>

      <ol className="space-y-4">
        {regions.map((region) => (
          <li
            key={region.id}
            className="rounded-lg border border-border bg-muted/35 p-4"
          >
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-medium text-foreground">{region.name}</h3>
              <span className="text-sm font-semibold text-primary">
                {formatProbability(region.score)}
              </span>
            </div>
            <div
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label={`${region.name} attention score`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(region.score * 100)}
            >
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
                style={{ width: `${region.score * 100}%` }}
              />
            </div>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {region.rationale}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
