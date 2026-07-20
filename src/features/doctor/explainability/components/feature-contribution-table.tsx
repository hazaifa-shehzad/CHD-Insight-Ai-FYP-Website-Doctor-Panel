import { HiArrowTrendingDown, HiArrowTrendingUp } from "react-icons/hi2";

import type { ClinicalFeatureImportanceItem } from "../types/explainability.types";
import {
  getContributionLabel,
  getFeatureDirectionLabel,
  sortFeaturesByImportance,
} from "../utils/feature-importance.utils";

interface FeatureContributionTableProps {
  features: ClinicalFeatureImportanceItem[];
}

export function FeatureContributionTable({
  features,
}: FeatureContributionTableProps) {
  const sortedFeatures = sortFeaturesByImportance(features);

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[680px] border-collapse text-left text-sm">
        <caption className="sr-only">
          Clinical feature values, importance, and prediction direction
        </caption>
        <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold">
              Feature
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Case value
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Importance
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Contribution
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Direction
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {sortedFeatures.map((feature) => {
            const supportsChd = feature.direction === "supports-chd";
            const DirectionIcon = supportsChd
              ? HiArrowTrendingUp
              : HiArrowTrendingDown;

            return (
              <tr
                key={feature.id}
                className="bg-card transition-colors hover:bg-muted/35"
              >
                <th
                  scope="row"
                  className="px-4 py-3 font-medium text-foreground"
                >
                  {feature.label}
                </th>
                <td className="px-4 py-3 text-muted-foreground">
                  {feature.displayValue}
                </td>
                <td className="px-4 py-3 text-foreground">
                  {Math.round(feature.importance * 100)}%
                </td>
                <td className="px-4 py-3 font-mono text-foreground">
                  {getContributionLabel(feature.contribution)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={
                      supportsChd
                        ? "inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-300"
                        : "inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300"
                    }
                  >
                    <DirectionIcon aria-hidden="true" className="size-3.5" />
                    {getFeatureDirectionLabel(feature.direction)}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
