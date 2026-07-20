"use client";

import { LuEye, LuReplace, LuTrash2 } from "react-icons/lu";
import { UltrasoundImagePreview } from "@/features/ultrasound-images/components/ultrasound-image-preview";
import {
  ULTRASOUND_VIEW_OPTIONS,
  formatFileSize,
} from "@/features/ultrasound-images/constants/upload.constants";
import type { UltrasoundImageRecord } from "@/features/ultrasound-images/types/ultrasound-image.types";

interface UploadedImagesGridProps {
  images: UltrasoundImageRecord[];
  onView: (image: UltrasoundImageRecord) => void;
  onReplace: (image: UltrasoundImageRecord) => void;
  onRemove: (image: UltrasoundImageRecord) => void;
}

export function UploadedImagesGrid({
  images,
  onView,
  onReplace,
  onRemove,
}: UploadedImagesGridProps) {
  if (images.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
        <p className="text-sm font-semibold text-foreground">
          No ultrasound images uploaded
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Add at least one validated prenatal ultrasound image to prepare this
          case for analysis.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {images.map((image) => {
        const viewLabel =
          ULTRASOUND_VIEW_OPTIONS.find(
            (option) => option.value === image.viewType,
          )?.label ?? "Unclassified";
        return (
          <article
            key={image.id}
            className="group overflow-hidden rounded-xl border border-border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-md motion-reduce:hover:translate-y-0"
          >
            <button
              type="button"
              onClick={() => onView(image)}
              className="relative block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40"
              aria-label={`View ${image.displayName}`}
            >
              <UltrasoundImagePreview
                src={image.url}
                alt={image.displayName}
                className="aspect-[4/3]"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100 group-focus-within:bg-black/30 group-focus-within:opacity-100">
                <span className="flex size-10 items-center justify-center rounded-full bg-background/90 text-foreground shadow-lg">
                  <LuEye className="size-5" aria-hidden="true" />
                </span>
              </span>
            </button>
            <div className="space-y-4 p-4">
              <div>
                <p className="truncate text-sm font-semibold text-foreground">
                  {image.displayName}
                </p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {viewLabel} · {formatFileSize(image.sizeBytes)} ·{" "}
                  {image.width} × {image.height}px
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onReplace(image)}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  <LuReplace className="size-4" aria-hidden="true" />
                  Replace
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(image)}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-destructive/30 px-3 text-sm font-semibold text-destructive transition hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/30"
                >
                  <LuTrash2 className="size-4" aria-hidden="true" />
                  Remove
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
