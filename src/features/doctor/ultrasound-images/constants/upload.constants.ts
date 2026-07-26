import type { CardiacView, UploadRequirements } from "@/features/ultrasound-images/types/ultrasound-image.types";

export const UPLOAD_REQUIREMENTS: UploadRequirements = { minimumImages: 1, maximumImages: 8, maximumFileSizeBytes: 10 * 1024 * 1024, minimumWidth: 224, minimumHeight: 224, allowedMimeTypes: ["image/jpeg", "image/png"], supportedCardiacViews: ["FOUR_CHAMBER", "THREE_VESSEL_TRACHEA", "LEFT_VENTRICULAR_OUTFLOW_TRACT", "RIGHT_VENTRICULAR_OUTFLOW_TRACT"], provisional: true };
export const MAX_ULTRASOUND_IMAGE_SIZE_BYTES = UPLOAD_REQUIREMENTS.maximumFileSizeBytes;
export const MAX_ULTRASOUND_IMAGE_COUNT = UPLOAD_REQUIREMENTS.maximumImages;
export const MIN_ULTRASOUND_IMAGE_WIDTH = UPLOAD_REQUIREMENTS.minimumWidth;
export const MIN_ULTRASOUND_IMAGE_HEIGHT = UPLOAD_REQUIREMENTS.minimumHeight;
export const SUPPORTED_ULTRASOUND_MIME_TYPES = ["image/jpeg", "image/png"] as const;
export const SUPPORTED_ULTRASOUND_EXTENSIONS = [".jpg", ".jpeg", ".png"] as const;
export const ULTRASOUND_ACCEPT_ATTRIBUTE = [...SUPPORTED_ULTRASOUND_MIME_TYPES, ...SUPPORTED_ULTRASOUND_EXTENSIONS].join(",");
export const ULTRASOUND_VIEW_OPTIONS: ReadonlyArray<{ label: string; value: CardiacView }> = [
  { label: "Four-chamber view", value: "FOUR_CHAMBER" },
  { label: "Three-vessel trachea", value: "THREE_VESSEL_TRACHEA" },
  { label: "Left ventricular outflow tract", value: "LEFT_VENTRICULAR_OUTFLOW_TRACT" },
  { label: "Right ventricular outflow tract", value: "RIGHT_VENTRICULAR_OUTFLOW_TRACT" },
  { label: "Unknown or unsupported", value: "UNKNOWN_OR_UNSUPPORTED" },
];
export const formatFileSize = (bytes: number): string => bytes < 1024 ? `${bytes} B` : bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
