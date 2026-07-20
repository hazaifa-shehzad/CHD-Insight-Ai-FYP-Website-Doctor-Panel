import type { UltrasoundViewType } from "@/features/ultrasound-images/types/ultrasound-image.types";

export const MAX_ULTRASOUND_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
export const MAX_ULTRASOUND_IMAGE_COUNT = 8;
export const MIN_ULTRASOUND_IMAGE_WIDTH = 224;
export const MIN_ULTRASOUND_IMAGE_HEIGHT = 224;

export const SUPPORTED_ULTRASOUND_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const SUPPORTED_ULTRASOUND_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
] as const;

export const ULTRASOUND_ACCEPT_ATTRIBUTE = [
  ...SUPPORTED_ULTRASOUND_MIME_TYPES,
  ...SUPPORTED_ULTRASOUND_EXTENSIONS,
].join(",");

export const ULTRASOUND_VIEW_OPTIONS: ReadonlyArray<{
  label: string;
  value: UltrasoundViewType;
}> = [
  { label: "Unclassified", value: "unclassified" },
  { label: "Four-chamber view", value: "four_chamber" },
  { label: "Three-vessel view", value: "three_vessel" },
  { label: "Outflow tract", value: "outflow_tract" },
  { label: "Aortic arch", value: "aortic_arch" },
  { label: "Ductal arch", value: "ductal_arch" },
  { label: "Other", value: "other" },
];

export const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};
