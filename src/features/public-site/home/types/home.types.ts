export type HomeIconName =
  | "activity"
  | "brain"
  | "database"
  | "eye"
  | "file"
  | "fusion"
  | "image"
  | "layers"
  | "lock"
  | "report"
  | "shield";

export interface TrustMetric {
  readonly value: number;
  readonly suffix?: string;
  readonly label: string;
  readonly detail: string;
}

export interface FeatureItem {
  readonly title: string;
  readonly description: string;
  readonly icon: HomeIconName;
}

export interface WorkflowStepItem {
  readonly step: number;
  readonly title: string;
  readonly description: string;
  readonly icon: HomeIconName;
}

export interface ResearchPrinciple {
  readonly title: string;
  readonly description: string;
  readonly icon: HomeIconName;
}
