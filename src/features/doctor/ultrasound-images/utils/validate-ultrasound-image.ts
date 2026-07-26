import { UPLOAD_REQUIREMENTS, formatFileSize } from "@/features/ultrasound-images/constants/upload.constants";
import type { UltrasoundImageValidationError } from "@/features/ultrasound-images/types/ultrasound-image.types";
import { createImagePreview } from "@/features/ultrasound-images/utils/create-image-preview";
import { revokeImagePreview } from "@/features/ultrasound-images/utils/revoke-image-preview";

export interface UltrasoundImageValidationResult { isValid: boolean; technicalValidationStatus: "PASSED" | "FAILED"; errors: UltrasoundImageValidationError[]; width?: number; height?: number; }

export const validateUltrasoundImage = async (file: File): Promise<UltrasoundImageValidationResult> => {
  const errors: UltrasoundImageValidationError[] = [];
  if (!file.size) errors.push({ code: "empty_file", fileName: file.name, message: "The file is empty." });
  if (!file.type.startsWith("image/")) errors.push({ code: "unsupported_type", fileName: file.name, message: "Choose an image file." });
  if (file.size > UPLOAD_REQUIREMENTS.maximumFileSizeBytes) errors.push({ code: "file_too_large", fileName: file.name, message: `The file exceeds the ${formatFileSize(UPLOAD_REQUIREMENTS.maximumFileSizeBytes)} limit.` });
  if (errors.length) return { isValid: false, technicalValidationStatus: "FAILED", errors };
  try {
    const preview = await createImagePreview(file);
    revokeImagePreview(preview.url);
    if (preview.width < UPLOAD_REQUIREMENTS.minimumWidth || preview.height < UPLOAD_REQUIREMENTS.minimumHeight) errors.push({ code: "dimensions_too_small", fileName: file.name, message: `Image dimensions must be at least ${UPLOAD_REQUIREMENTS.minimumWidth} × ${UPLOAD_REQUIREMENTS.minimumHeight} pixels.` });
    return { isValid: errors.length === 0, technicalValidationStatus: errors.length === 0 ? "PASSED" : "FAILED", errors, width: preview.width, height: preview.height };
  } catch {
    errors.push({ code: "unreadable_image", fileName: file.name, message: "The image is corrupted or cannot be read by the browser." });
    return { isValid: false, technicalValidationStatus: "FAILED", errors };
  }
};
