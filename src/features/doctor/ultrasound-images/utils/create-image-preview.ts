import type { ImagePreviewDetails } from "@/features/ultrasound-images/types/ultrasound-image.types";
import { revokeImagePreview } from "@/features/ultrasound-images/utils/revoke-image-preview";

export const createImagePreview = (file: File): Promise<ImagePreviewDetails> =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      resolve({
        url,
        width: image.naturalWidth,
        height: image.naturalHeight,
      });
    };

    image.onerror = () => {
      revokeImagePreview(url);
      reject(new Error("The selected file could not be decoded as an image."));
    };

    image.src = url;
  });
