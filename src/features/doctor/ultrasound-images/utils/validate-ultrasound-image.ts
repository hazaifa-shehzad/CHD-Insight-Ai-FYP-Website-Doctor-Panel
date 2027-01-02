import { checkFileContent } from "@/features/doctor/case-files/utils/file-content";
import type {
  UltrasoundImageValidationError,
  UploadRequirements,
} from "../types/ultrasound-image.types";

/** Decode the file in the browser to read its size. The file itself is not changed. */
export function readImageSize(file: Blob) {
  return new Promise<{ width: number; height: number }>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    const finish = (done: () => void) => () => {
      URL.revokeObjectURL(url);
      done();
    };
    image.onload = finish(() =>
      resolve({ width: image.naturalWidth, height: image.naturalHeight }),
    );
    image.onerror = finish(() => reject(new Error("Unreadable image")));
    image.src = url;
  });
}

export async function validateUltrasoundImage(
  file: File,
  rules: UploadRequirements,
): Promise<{
  error?: UltrasoundImageValidationError;
  width?: number;
  height?: number;
}> {
  const message = await checkFileContent(
    file,
    rules.allowedMimeTypes,
    rules.maximumFileSizeBytes,
  );
  if (message) return { error: { code: "unsupported_file", message } };
  try {
    const size = await readImageSize(file);
    if (size.width < rules.minimumWidth || size.height < rules.minimumHeight)
      return {
        ...size,
        error: {
          code: "dimensions",
          message: `The image must be at least ${rules.minimumWidth} × ${rules.minimumHeight} px.`,
        },
      };
    if (rules.maximumPixels && size.width * size.height > rules.maximumPixels)
      return {
        ...size,
        error: {
          code: "dimensions",
          message: `The image has more than ${Math.floor(rules.maximumPixels / 1e6)} million pixels.`,
        },
      };
    return size;
  } catch {
    return {
      error: {
        code: "unreadable_image",
        message: "The image is damaged or cannot be read.",
      },
    };
  }
}
