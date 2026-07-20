export type MethodologyIconKey =
  | "acquire"
  | "audit"
  | "prepare"
  | "split"
  | "train"
  | "evaluate"
  | "image"
  | "clinical"
  | "fusion"
  | "explain";

export interface PipelineStage {
  readonly step: string;
  readonly title: string;
  readonly description: string;
  readonly outputs: readonly string[];
  readonly icon: MethodologyIconKey;
}

export interface ModelCapability {
  readonly label: string;
  readonly value: string;
}

export interface ModelSectionContent {
  readonly eyebrow: string;
  readonly title: string;
  readonly description: string;
  readonly architecture: string;
  readonly capabilities: readonly ModelCapability[];
  readonly process: readonly string[];
  readonly safeguards: readonly string[];
}

export interface FusionStage {
  readonly title: string;
  readonly description: string;
}

export interface ExplainabilityMethod {
  readonly title: string;
  readonly modality: "Ultrasound" | "Clinical" | "Multimodal";
  readonly description: string;
  readonly output: string;
}

export interface EvaluationPhase {
  readonly phase: string;
  readonly title: string;
  readonly description: string;
  readonly checks: readonly string[];
}
