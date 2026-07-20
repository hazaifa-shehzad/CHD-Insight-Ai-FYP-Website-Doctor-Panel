import type {
  ClinicalFeatureImportanceItem,
  FeatureDirection,
} from "../types/explainability.types";

export interface FeatureImportanceChartDatum {
  id: string;
  feature: string;
  importance: number;
  contribution: number;
  direction: FeatureDirection;
}

export const sortFeaturesByImportance = (
  features: ClinicalFeatureImportanceItem[],
): ClinicalFeatureImportanceItem[] =>
  [...features].sort((first, second) => second.importance - first.importance);

export const toFeatureImportanceChartData = (
  features: ClinicalFeatureImportanceItem[],
): FeatureImportanceChartDatum[] =>
  sortFeaturesByImportance(features).map((feature) => ({
    id: feature.id,
    feature: feature.label,
    importance: Math.round(feature.importance * 100),
    contribution: feature.contribution,
    direction: feature.direction,
  }));

export const getFeatureDirectionLabel = (
  direction: FeatureDirection,
): string =>
  direction === "supports-chd" ? "Supports CHD" : "Supports non-CHD";

export const getContributionLabel = (contribution: number): string => {
  const formatted = new Intl.NumberFormat("en", {
    signDisplay: "always",
    maximumFractionDigits: 2,
  }).format(contribution);

  return formatted;
};
