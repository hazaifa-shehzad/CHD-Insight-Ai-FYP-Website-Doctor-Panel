export interface WorkflowStepItem {
  readonly step: number;
  readonly title: string;
  readonly description: string;
  /** Says in words what the animated portal shows in this step. */
  readonly demoLabel: string;
}

export interface ResearchTopic {
  readonly title: string;
  readonly description: string;
  readonly href: string;
}
