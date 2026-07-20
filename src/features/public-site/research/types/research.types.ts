export type ResearchIconKey =
  | "dataset"
  | "patient"
  | "image"
  | "condition"
  | "objective"
  | "contribution"
  | "metric"
  | "limitation"
  | "future";

export interface ResearchHeroStat {
  readonly label: string;
  readonly value: string;
  readonly detail: string;
  readonly icon: ResearchIconKey;
}

export interface DatasetStatistic {
  readonly label: string;
  readonly value: string;
  readonly detail: string;
  readonly icon: ResearchIconKey;
}

export interface ResearchObjective {
  readonly title: string;
  readonly description: string;
  readonly outcomes: readonly string[];
}

export interface ResearchContribution {
  readonly title: string;
  readonly description: string;
  readonly evidence: string;
}

export interface EvaluationMetric {
  readonly name: string;
  readonly abbreviation: string;
  readonly purpose: string;
  readonly priority: "Primary" | "Supporting";
}

export interface ResearchLimitation {
  readonly title: string;
  readonly description: string;
  readonly mitigation: string;
}

export interface FutureResearchDirection {
  readonly title: string;
  readonly description: string;
  readonly stage: "Near term" | "Long term";
}
