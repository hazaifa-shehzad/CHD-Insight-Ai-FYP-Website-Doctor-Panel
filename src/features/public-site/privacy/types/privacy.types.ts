export interface PrivacySectionContent {
  readonly id: string;
  readonly title: string;
  readonly summary?: string;
  readonly paragraphs: readonly string[];
  readonly items?: readonly string[];
  readonly notice?: string;
}

export interface PrivacyNavigationItem {
  readonly id: string;
  readonly label: string;
}
