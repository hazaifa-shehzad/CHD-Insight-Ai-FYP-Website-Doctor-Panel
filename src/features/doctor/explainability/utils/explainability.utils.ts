import type {
  AttentionRegion,
  ExplainabilityData,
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

export const cloneExplainabilityForAnalysis = (
  source: ExplainabilityData,
  analysisId: string,
): ExplainabilityData => ({
  ...source,
  analysisId,
  caseId: analysisId.startsWith("exp-")
    ? source.caseId
    : `CHD-${analysisId.toUpperCase()}`,
  originalImage: { ...source.originalImage },
  heatmapImage: { ...source.heatmapImage },
  attentionRegions: source.attentionRegions.map((region) => ({ ...region })),
  clinicalFeatures: source.clinicalFeatures.map((feature) => ({ ...feature })),
  summary: {
    ...source.summary,
    supportingSignals: [...source.summary.supportingSignals],
    counterSignals: [...source.summary.counterSignals],
  },
  methods: source.methods.map((method) => ({ ...method })),
  limitations: [...source.limitations],
});
