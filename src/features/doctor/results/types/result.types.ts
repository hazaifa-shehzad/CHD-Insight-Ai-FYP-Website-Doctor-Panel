export type PredictionLabel = "CHD" | "NON_CHD";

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
  confidence?: number;
  model: ModelInformation;
  analysis: AnalysisInformationDetails;
  explanationSummary?: string;
  reportAvailable: boolean;
  isDemonstration?: boolean;
}
