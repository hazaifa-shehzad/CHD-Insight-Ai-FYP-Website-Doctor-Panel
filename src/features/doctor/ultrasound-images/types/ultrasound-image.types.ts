export type UltrasoundImageStatus =
  "queued" | "validating" | "uploading" | "ready" | "error";

export type UltrasoundViewType =
  | "four_chamber"
  | "three_vessel"
  | "outflow_tract"
  | "aortic_arch"
  | "ductal_arch"
  | "other"
  | "unclassified";

export type UltrasoundImageValidationCode =
  | "unsupported_type"
  | "unsupported_extension"
  | "file_too_large"
  | "empty_file"
  | "invalid_signature"
  | "unreadable_image"
  | "duplicate_file"
  | "dimensions_too_small"
  | "image_limit_exceeded";

export interface UltrasoundImageValidationError {
  code: UltrasoundImageValidationCode;
  message: string;
  fileName?: string;
}

export interface UltrasoundImageRecord {
  id: string;
  fileId: string;
  caseId: string;
  displayName: string;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  viewType: UltrasoundViewType;
  url: string;
  uploadedBy: string;
  uploadStatus: "READY";
  usedInAnalysis: boolean;
  analysisId?: string;
  readOnly: boolean;
  checksum?: string;
  uploadedAt: string;
  updatedAt: string;
}

export interface PendingUltrasoundImage {
  clientId: string;
  file: File;
  previewUrl: string;
  status: UltrasoundImageStatus;
  progress: number;
  width?: number;
  height?: number;
  errors: UltrasoundImageValidationError[];
}

export interface UltrasoundImagesResponse {
  data: UltrasoundImageRecord[];
}

export interface UltrasoundImageResponse {
  data: UltrasoundImageRecord;
  message: string;
}

export interface RemoveUltrasoundImageResponse {
  message: string;
}

export interface UploadUltrasoundImageVariables {
  file: File;
  viewType?: UltrasoundViewType;
  signal?: AbortSignal;
  onProgress?: (progress: number) => void;
}

export interface ReplaceUltrasoundImageVariables extends UploadUltrasoundImageVariables {
  imageId: string;
}

export interface ImagePreviewDetails {
  url: string;
  width: number;
  height: number;
}
