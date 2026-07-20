export type PredictionLabel = "CHD" | "NON_CHD";
export type RiskLevel = "LOW" | "MODERATE" | "HIGH";
export type ConfidenceBand = "LIMITED" | "MODERATE" | "STRONG" | "VERY_STRONG";
export type ComponentScoreKey = "IMAGE" | "CLINICAL" | "FUSION";

export interface ChdClassResult {
  code: string;
  name: string;
  description?: string;
}

export interface ComponentScore {
  key: ComponentScoreKey;
  label: string;
  score: number;
  description: string;
}

export interface ModelInformation {
  name: string;
  version: string;
  preprocessingVersion: string;
  classMappingVersion?: string;
  deployedAt?: string;
  supportedClasses: string[];
  evaluationNote?: string;
}

export interface AnalysisInformationDetails {
  requestedAt: string;
  completedAt: string;
  durationMs: number;
  requestedBy: string;
  inputSnapshotId: string;
}

export interface AnalysisResult {
  id: string;
  analysisId: string;
  caseId: string;
  caseReference: string;
  prediction: PredictionLabel;
  confidence: number;
  riskLevel: RiskLevel;
  chdClass?: ChdClassResult;
  componentScores: ComponentScore[];
  model: ModelInformation;
  analysis: AnalysisInformationDetails;
  explanationSummary?: string;
  reportAvailable: boolean;
}
