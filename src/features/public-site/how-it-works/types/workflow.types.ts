export type WorkflowStageId =
  | "image-processing"
  | "clinical-processing"
  | "fusion"
  | "explainability"
  | "report-generation";

export type WorkflowIconName = "brain" | "database" | "eye" | "file" | "image";

export interface WorkflowStage {
  readonly id: WorkflowStageId;
  readonly step: number;
  readonly title: string;
  readonly shortTitle: string;
  readonly description: string;
  readonly outcome: string;
  readonly icon: WorkflowIconName;
  readonly points: readonly string[];
}

export interface ProcessingDetail {
  readonly label: string;
  readonly value: string;
}
