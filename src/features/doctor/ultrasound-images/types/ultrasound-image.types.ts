import type { z } from "zod";
import type {
  cardiacViewSchema,
  imageConfirmationSchema,
  ultrasoundImageSchema,
  uploadRequirementsSchema,
} from "../schemas/ultrasound-image.schema";

export type CardiacView = z.infer<typeof cardiacViewSchema>;
export type UltrasoundImageRecord = z.infer<typeof ultrasoundImageSchema>;
export type UploadRequirements = z.infer<typeof uploadRequirementsSchema>;
export type ImageConfirmation = z.infer<typeof imageConfirmationSchema>;

export type UltrasoundImageValidationCode =
  | "unsupported_file"
  | "unreadable_image"
  | "duplicate_file"
  | "dimensions"
  | "image_limit_exceeded"
  | "rejected";
export interface UltrasoundImageValidationError {
  code: UltrasoundImageValidationCode;
  message: string;
  fileName?: string;
}

/**
 * queued, validating and uploading are still running. "unconfirmed" means the reply
 * was lost and the saved list could not be read, so another upload is not offered.
 */
export type PendingImageStatus =
  "queued" | "validating" | "uploading" | "unconfirmed" | "error";
export interface PendingUltrasoundImage {
  clientId: string;
  file: File;
  status: PendingImageStatus;
  progress: number;
  canRetry?: boolean;
  width?: number;
  height?: number;
  errors: UltrasoundImageValidationError[];
}

export interface UploadUltrasoundImageVariables {
  file: File;
  signal?: AbortSignal;
  onProgress?: (progress: number) => void;
}
export interface ReplaceUltrasoundImageVariables extends UploadUltrasoundImageVariables {
  imageId: string;
}

/** What is needed to fetch and show one stored image. */
export interface StoredImage {
  id: string;
  caseId: string;
  sizeBytes: number;
  width?: number;
  height?: number;
}
