import type { CardiacView } from "../types/ultrasound-image.types";

// Labels only. Limits and formats come from the server: see useUploadRequirements.
export const ULTRASOUND_VIEW_OPTIONS: ReadonlyArray<{
  label: string;
  value: CardiacView;
}> = [
  { label: "Four-chamber view", value: "FOUR_CHAMBER" },
  { label: "Three-vessel trachea", value: "THREE_VESSEL_TRACHEA" },
  {
    label: "Left ventricular outflow tract",
    value: "LEFT_VENTRICULAR_OUTFLOW_TRACT",
  },
  {
    label: "Right ventricular outflow tract",
    value: "RIGHT_VENTRICULAR_OUTFLOW_TRACT",
  },
];

export const getViewLabel = (view?: string) =>
  ULTRASOUND_VIEW_OPTIONS.find((option) => option.value === view)?.label ??
  "View not chosen";
