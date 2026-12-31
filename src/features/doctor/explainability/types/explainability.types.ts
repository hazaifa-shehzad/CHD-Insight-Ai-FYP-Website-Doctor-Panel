export type FeatureDirection = "supports-chd" | "supports-non-chd";

export interface ExplainabilityImage {
  id: string;
  label: string;
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface AttentionRegion {
  id: string;
  name: string;
  score: number;
  rationale: string;
}

export interface ClinicalFeatureImportanceItem {
  id: string;
  feature: string;
  label: string;
  rawValue: number | string;
  displayValue: string;
  importance: number;
  contribution: number;
  direction: FeatureDirection;
}

export interface ExplainabilityMethod {
  id: string;
  name: string;
  abbreviation: string;
  description: string;
  evidenceType: "image" | "clinical" | "multimodal";
}

export interface ExplanationNarrative {
  headline: string;
  narrative: string;
  confidenceContext: string;
  supportingSignals: string[];
  counterSignals: string[];
}

export interface ExplainabilityData {
  analysisId: string;
  caseId: string;
  generatedAt: string;
  modelVersion: string;
  predictionLabel: string;
  predictionProbability: number;
  originalImage: ExplainabilityImage;
  heatmapImage: ExplainabilityImage;
  attentionRegions: AttentionRegion[];
  clinicalFeatures: ClinicalFeatureImportanceItem[];
  summary: ExplanationNarrative;
  methods: ExplainabilityMethod[];
  limitations: string[];
}

/** What the server can say today: it has no explanation for the analysis. */
export interface ExplainabilityAvailability {
  analysisId: string;
  available: false;
  limitations: string[];
}

export interface ExplainabilityScreenProps {
  analysisId: string;
  onBack?: () => void;
}
