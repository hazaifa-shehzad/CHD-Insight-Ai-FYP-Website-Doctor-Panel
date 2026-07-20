import type {
  ConfidenceBand,
  RiskLevel,
} from "@/features/results/types/result.types";

export function clampConfidence(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.min(1, Math.max(0, value));
}

export function confidenceToPercent(value: number): number {
  return Math.round(clampConfidence(value) * 1000) / 10;
}

export function getConfidenceBand(value: number): ConfidenceBand {
  const confidence = clampConfidence(value);

  if (confidence >= 0.9) {
    return "VERY_STRONG";
  }
  if (confidence >= 0.75) {
    return "STRONG";
  }
  if (confidence >= 0.6) {
    return "MODERATE";
  }
  return "LIMITED";
}

export function getConfidenceBandLabel(band: ConfidenceBand): string {
  const labels: Record<ConfidenceBand, string> = {
    LIMITED: "Limited confidence",
    MODERATE: "Moderate confidence",
    STRONG: "Strong confidence",
    VERY_STRONG: "Very strong confidence",
  };

  return labels[band];
}

export function inferRiskLevel(
  predictionIsChd: boolean,
  confidence: number,
): RiskLevel {
  if (!predictionIsChd) {
    return "LOW";
  }

  const safeConfidence = clampConfidence(confidence);
  if (safeConfidence >= 0.8) {
    return "HIGH";
  }
  return "MODERATE";
}
