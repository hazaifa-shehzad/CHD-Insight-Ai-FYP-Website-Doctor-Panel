import {
  MAX_ULTRASOUND_IMAGE_SIZE_BYTES,
  MIN_ULTRASOUND_IMAGE_HEIGHT,
  MIN_ULTRASOUND_IMAGE_WIDTH,
  SUPPORTED_ULTRASOUND_EXTENSIONS,
  SUPPORTED_ULTRASOUND_MIME_TYPES,
  formatFileSize,
} from "@/features/ultrasound-images/constants/upload.constants";
import type { UltrasoundImageValidationError } from "@/features/ultrasound-images/types/ultrasound-image.types";
import { createImagePreview } from "@/features/ultrasound-images/utils/create-image-preview";
import { revokeImagePreview } from "@/features/ultrasound-images/utils/revoke-image-preview";

export interface UltrasoundImageValidationResult {
  isValid: boolean;
  errors: UltrasoundImageValidationError[];
  width?: number;
  height?: number;
}

const hasValidSignature = async (file: File): Promise<boolean> => {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng =
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a;
  const isWebp =
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50;

  return isJpeg || isPng || isWebp;
};

export const validateUltrasoundImage = async (
  file: File,
): Promise<UltrasoundImageValidationResult> => {
  const errors: UltrasoundImageValidationError[] = [];
  const fileName = file.name;
  const extension = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;

  if (file.size === 0) {
    errors.push({
      code: "empty_file",
      fileName,
      message: "The file is empty.",
    });
  }

  if (
    !SUPPORTED_ULTRASOUND_MIME_TYPES.includes(
      file.type as (typeof SUPPORTED_ULTRASOUND_MIME_TYPES)[number],
    )
  ) {
    errors.push({
      code: "unsupported_type",
      fileName,
      message: "Use a JPEG, PNG, or WebP image.",
    });
  }

  if (
    !SUPPORTED_ULTRASOUND_EXTENSIONS.includes(
      extension as (typeof SUPPORTED_ULTRASOUND_EXTENSIONS)[number],
    )
  ) {
    errors.push({
      code: "unsupported_extension",
      fileName,
      message: "The filename must end in .jpg, .jpeg, .png, or .webp.",
    });
  }

  if (file.size > MAX_ULTRASOUND_IMAGE_SIZE_BYTES) {
    errors.push({
      code: "file_too_large",
      fileName,
      message: `The file exceeds the ${formatFileSize(MAX_ULTRASOUND_IMAGE_SIZE_BYTES)} limit.`,
    });
  }

  if (errors.some((error) => error.code === "empty_file")) {
    return { isValid: false, errors };
  }

  if (!(await hasValidSignature(file))) {
    errors.push({
      code: "invalid_signature",
      fileName,
      message: "The file content does not match a supported image format.",
    });
  }

  try {
    const preview = await createImagePreview(file);
    revokeImagePreview(preview.url);

    if (
      preview.width < MIN_ULTRASOUND_IMAGE_WIDTH ||
      preview.height < MIN_ULTRASOUND_IMAGE_HEIGHT
    ) {
      errors.push({
        code: "dimensions_too_small",
        fileName,
        message: `Image dimensions must be at least ${MIN_ULTRASOUND_IMAGE_WIDTH} × ${MIN_ULTRASOUND_IMAGE_HEIGHT} pixels.`,
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
      width: preview.width,
      height: preview.height,
    };
  } catch {
    errors.push({
      code: "unreadable_image",
      fileName,
      message: "The image is corrupted or cannot be read by the browser.",
    });

    return { isValid: false, errors };
  }
};
