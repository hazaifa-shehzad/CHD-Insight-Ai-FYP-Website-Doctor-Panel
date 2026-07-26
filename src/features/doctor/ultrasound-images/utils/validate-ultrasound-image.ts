import { UPLOAD_REQUIREMENTS, SUPPORTED_ULTRASOUND_EXTENSIONS, formatFileSize } from "@/features/ultrasound-images/constants/upload.constants";
import type { UltrasoundImageValidationError } from "@/features/ultrasound-images/types/ultrasound-image.types";
import { createImagePreview } from "@/features/ultrasound-images/utils/create-image-preview";
import { revokeImagePreview } from "@/features/ultrasound-images/utils/revoke-image-preview";

export interface UltrasoundImageValidationResult { isValid: boolean; technicalValidationStatus: "PASSED" | "FAILED"; errors: UltrasoundImageValidationError[]; width?: number; height?: number; }

const hasValidSignature = async (file: File): Promise<boolean> => {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  return (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) || (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a);
};

export const validateUltrasoundImage = async (file: File): Promise<UltrasoundImageValidationResult> => {
  const errors: UltrasoundImageValidationError[] = [];
  const extension = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
  if (!file.size) errors.push({ code: "empty_file", fileName: file.name, message: "The file is empty." });
  if (!UPLOAD_REQUIREMENTS.allowedMimeTypes.includes(file.type)) errors.push({ code: "unsupported_type", fileName: file.name, message: "Use a PNG, JPG, or JPEG image." });
  if (!SUPPORTED_ULTRASOUND_EXTENSIONS.includes(extension as ".jpg" | ".jpeg" | ".png")) errors.push({ code: "unsupported_extension", fileName: file.name, message: "The filename must end in .jpg, .jpeg, or .png." });
  if (file.size > UPLOAD_REQUIREMENTS.maximumFileSizeBytes) errors.push({ code: "file_too_large", fileName: file.name, message: `The file exceeds the ${formatFileSize(UPLOAD_REQUIREMENTS.maximumFileSizeBytes)} limit.` });
  if (errors.length) return { isValid: false, technicalValidationStatus: "FAILED", errors };
  if (!(await hasValidSignature(file))) errors.push({ code: "invalid_signature", fileName: file.name, message: "The file content does not match a supported image format." });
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
