"use client";

import { LuLoaderCircle, LuRefreshCw, LuTrash2 } from "react-icons/lu";
import { buttonStyles } from "@/components/ui/button-styles";
import { ImageValidationErrors } from "@/features/ultrasound-images/components/image-validation-errors";
import { UltrasoundImagePreview } from "@/features/ultrasound-images/components/ultrasound-image-preview";
import { UploadProgress } from "@/features/ultrasound-images/components/upload-progress";
import { formatFileSize } from "@/features/doctor/case-files/utils/file-content";
import type { PendingUltrasoundImage } from "@/features/ultrasound-images/types/ultrasound-image.types";

interface ImageUploadCardProps {
  item: PendingUltrasoundImage;
  onDismiss: () => void;
  onRetry: () => void;
  onRecheck: () => void;
}

export function ImageUploadCard({
  item,
  onDismiss,
  onRetry,
  onRecheck,
}: ImageUploadCardProps) {
  const stopped = item.status === "error" || item.status === "unconfirmed";
  const retry =
    item.status === "unconfirmed"
      ? { label: "Check again", run: onRecheck }
      : item.canRetry
        ? { label: "Retry upload", run: onRetry }
        : null;

  return (
    <article className="overflow-hidden rounded-xl border border-border bg-card">
      <UltrasoundImagePreview
        blob={item.file}
        alt="Image waiting to be uploaded"
        className="aspect-[4/3]"
      />
      <div className="space-y-4 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {item.file.name}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {formatFileSize(item.file.size)}
              {item.width && item.height
                ? `, ${item.width} × ${item.height} px`
                : ""}
            </p>
          </div>
          {!stopped ? (
            <LuLoaderCircle
              className="size-4 shrink-0 animate-spin text-primary motion-reduce:animate-none"
              aria-label="Processing image"
            />
          ) : null}
        </div>

        {item.status === "queued" || item.status === "validating" ? (
          <p className="text-sm font-medium text-muted-foreground">
            {item.status === "queued" ? "Waiting…" : "Checking the file…"}
          </p>
        ) : null}
        {item.status === "unconfirmed" ? (
          <p role="alert" className="text-sm leading-6 text-foreground">
            The connection dropped, so we don&apos;t know if this image was
            saved. Check again before uploading it a second time.
          </p>
        ) : null}

        {item.status === "uploading" ? (
          <UploadProgress progress={item.progress} />
        ) : null}
        <ImageValidationErrors errors={item.errors} />

        <div className="flex flex-col gap-2 sm:flex-row">
          {retry ? (
            <button
              type="button"
              onClick={retry.run}
              className={`${buttonStyles.secondary} flex-1`}
            >
              <LuRefreshCw className="size-4" aria-hidden="true" />
              {retry.label}
            </button>
          ) : null}
          <button
            type="button"
            onClick={onDismiss}
            className={`${buttonStyles.quietDanger} flex-1`}
          >
            <LuTrash2 className="size-4" aria-hidden="true" />
            {stopped ? "Dismiss" : "Cancel upload"}
          </button>
        </div>
      </div>
    </article>
  );
}
