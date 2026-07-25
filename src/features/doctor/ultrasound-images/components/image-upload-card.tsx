"use client";

import { LuLoaderCircle, LuRefreshCw, LuTrash2 } from "react-icons/lu";
import { ImageValidationErrors } from "@/features/ultrasound-images/components/image-validation-errors";
import { UltrasoundImagePreview } from "@/features/ultrasound-images/components/ultrasound-image-preview";
import { UploadProgress } from "@/features/ultrasound-images/components/upload-progress";
import { formatFileSize } from "@/features/ultrasound-images/constants/upload.constants";
import type { PendingUltrasoundImage } from "@/features/ultrasound-images/types/ultrasound-image.types";

interface ImageUploadCardProps {
  item: PendingUltrasoundImage;
  onDismiss: () => void;
  onRetry: () => void;
}

export function ImageUploadCard({
  item,
  onDismiss,
  onRetry,
}: ImageUploadCardProps) {
  const canRetry = item.status === "error" && item.errors.length === 0;
  const canDismiss =
    item.status === "error" ||
    item.status === "validating" ||
    item.status === "uploading";

  return (
    <article className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <UltrasoundImagePreview
        src={item.previewUrl}
        alt={`Pending ultrasound image ${item.file.name}`}
        className="aspect-[4/3]"
      />
      <div className="space-y-4 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {item.file.name}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {formatFileSize(item.file.size)}
              {item.width && item.height
                ? ` · ${item.width} × ${item.height}px`
                : ""}
            </p>
          </div>
          {item.status === "validating" || item.status === "uploading" ? (
            <LuLoaderCircle
              className="size-4 shrink-0 animate-spin text-primary motion-reduce:animate-none"
              aria-label="Processing image"
            />
          ) : null}
        </div>

        {item.status === "validating" ? (
          <p className="text-xs font-medium text-muted-foreground">
            Checking file content and image quality…
          </p>
        ) : null}

        {item.status === "uploading" ? (
          <UploadProgress progress={item.progress} />
        ) : null}
        <ImageValidationErrors errors={item.errors} />

        {canDismiss ? (
          <div className="flex flex-col gap-2 sm:flex-row">
            {canRetry ? (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              >
                <LuRefreshCw className="size-4" aria-hidden="true" />
                Retry upload
              </button>
            ) : null}
            {canDismiss ? (
              <button
                type="button"
                onClick={onDismiss}
                className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-destructive/30 px-3 text-sm font-semibold text-destructive transition hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/30"
              >
                <LuTrash2 className="size-4" aria-hidden="true" />
                {item.status === "error" ? "Remove" : "Cancel upload"}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}
