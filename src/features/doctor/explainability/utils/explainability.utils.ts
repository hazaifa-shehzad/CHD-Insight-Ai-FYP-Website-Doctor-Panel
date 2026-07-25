import type {
  AttentionRegion,
} from "../types/explainability.types";

export const clampPercentage = (value: number): number =>
  Math.min(100, Math.max(0, value));

export const formatProbability = (value: number): string =>
  new Intl.NumberFormat("en", {
    style: "percent",
    maximumFractionDigits: 0,
  }).format(value);

export const formatExplainabilityDate = (isoDate: string): string =>
  new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(isoDate));

export const getTopAttentionRegion = (
  regions: AttentionRegion[],
): AttentionRegion | undefined =>
  [...regions].sort((first, second) => second.score - first.score)[0];
