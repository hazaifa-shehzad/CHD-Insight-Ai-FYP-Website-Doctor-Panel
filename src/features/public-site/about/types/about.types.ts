export type AboutIconName =
  | "activity"
  | "brain"
  | "code"
  | "database"
  | "eye"
  | "heart"
  | "layers"
  | "shield"
  | "users";

export interface ObjectiveItem {
  readonly title: string;
  readonly description: string;
  readonly icon: AboutIconName;
}

export interface ScopeItem {
  readonly title: string;
  readonly description: string;
  readonly status: "Included" | "Controlled" | "Future";
}

export interface TechnologyItem {
  readonly layer: string;
  readonly technology: string;
  readonly purpose: string;
  readonly icon: AboutIconName;
}

export interface TeamMember {
  readonly name: string;
  readonly role: string;
  readonly responsibility: string;
  readonly initials: string;
}
