export type CHDTypeSlug =
  | "ventricular-septal-defect"
  | "atrial-septal-defect"
  | "tetralogy-of-fallot"
  | "transposition-of-great-arteries"
  | "coarctation-of-aorta";

export type CHDIconName = "artery" | "chambers" | "flow" | "heart" | "septum";

export interface CHDType {
  readonly slug: CHDTypeSlug;
  readonly name: string;
  readonly abbreviation: string;
  readonly summary: string;
  readonly anatomy: string;
  readonly prenatalReview: string;
  readonly modelScope: string;
  readonly icon: CHDIconName;
  readonly reviewPoints: readonly string[];
}

export interface ClassificationStage {
  readonly step: number;
  readonly title: string;
  readonly description: string;
}
