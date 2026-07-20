export interface DisclaimerLimitation {
  readonly title: string;
  readonly description: string;
  readonly action: string;
  readonly severity: "Critical" | "Important";
}

export interface DisclaimerSectionContent {
  readonly id: string;
  readonly title: string;
  readonly paragraphs: readonly string[];
  readonly items?: readonly string[];
}
