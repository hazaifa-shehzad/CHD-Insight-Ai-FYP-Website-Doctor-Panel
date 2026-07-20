"use client";

import { useEffect, useState } from "react";
import type { ImagePreviewDetails } from "@/features/ultrasound-images/types/ultrasound-image.types";
import { createImagePreview } from "@/features/ultrasound-images/utils/create-image-preview";
import { revokeImagePreview } from "@/features/ultrasound-images/utils/revoke-image-preview";

interface ImagePreviewState {
  preview: ImagePreviewDetails | null;
  isLoading: boolean;
  error: string | null;
}

const EMPTY_PREVIEW_STATE: ImagePreviewState = {
  preview: null,
  isLoading: false,
  error: null,
};

export const useImagePreview = (file: File | null): ImagePreviewState => {
  const [state, setState] = useState<ImagePreviewState>(EMPTY_PREVIEW_STATE);

  useEffect(() => {
    let active = true;
    let previewUrl: string | null = null;

    if (!file) {
      return undefined;
    }

    queueMicrotask(() => {
      if (active) {
        setState({ preview: null, isLoading: true, error: null });
      }
    });

    createImagePreview(file)
      .then((preview) => {
        previewUrl = preview.url;
        if (active) {
          setState({ preview, isLoading: false, error: null });
        } else {
          revokeImagePreview(preview.url);
        }
      })
      .catch(() => {
        if (active) {
          setState({
            preview: null,
            isLoading: false,
            error: "The selected image cannot be previewed.",
          });
        }
      });

    return () => {
      active = false;
      revokeImagePreview(previewUrl);
    };
  }, [file]);

  return file ? state : EMPTY_PREVIEW_STATE;
};
