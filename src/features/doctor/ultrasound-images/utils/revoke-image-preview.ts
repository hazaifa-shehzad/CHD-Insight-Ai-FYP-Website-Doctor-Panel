export const revokeImagePreview = (previewUrl?: string | null): void => {
  if (previewUrl?.startsWith("blob:")) {
    URL.revokeObjectURL(previewUrl);
  }
};
