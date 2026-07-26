import Link from "next/link";
import { FiCheckCircle, FiEdit3, FiExternalLink, FiImage } from "react-icons/fi";
import type { ImageReviewSummary } from "@/features/analyses/types/analysis.types";

interface ImageReviewProps {
  images: ImageReviewSummary;
  editHref?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  const kilobytes = bytes / 1024;
  if (kilobytes < 1024) {
    return `${kilobytes.toFixed(1)} KB`;
  }

  return `${(kilobytes / 1024).toFixed(1)} MB`;
}

export function ImageReview({ images, editHref }: ImageReviewProps) {
  const isComplete = images.acceptedImages >= images.requiredImages;

  return (
    <section
      className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
      aria-labelledby="image-review-title"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <FiImage className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="image-review-title"
              className="text-lg font-semibold text-foreground"
            >
              Ultrasound image review
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              <span>
                {images.acceptedImages} accepted image
                {images.acceptedImages === 1 ? "" : "s"}
              </span>
              {isComplete ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                  <FiCheckCircle className="size-4" aria-hidden="true" />
                  Clinical confirmation complete
                </span>
              ) : null}
            </div>
          </div>
        </div>
        {editHref ? (
          <Link
            href={editHref}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground shadow-sm outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <FiEdit3 className="size-4" aria-hidden="true" />
            Manage images
          </Link>
        ) : null}
      </div>

      {images.images.length > 0 ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {images.images.map((image) => (
            <article
              key={image.id}
              className="overflow-hidden rounded-xl border border-border bg-muted/25"
            >
            <div className="flex aspect-[16/9] items-center justify-center bg-muted/70">
              {image.previewUrl ? (
                <div
                  role="img"
                  aria-label={`${image.viewLabel} ultrasound preview`}
                  className="h-full w-full bg-contain bg-center bg-no-repeat"
                  style={{ backgroundImage: `url(${JSON.stringify(image.previewUrl)})` }}
                />
              ) : (
                <FiImage
                  className="size-10 text-muted-foreground/60"
                  aria-hidden="true"
                />
              )}
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-foreground">
                    {image.viewLabel}
                  </h3>
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {image.filename}
                  </p>
                </div>
                {image.previewUrl ? (
                  <a
                    href={image.previewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                    aria-label={`Open ${image.viewLabel} preview`}
                  >
                    <FiExternalLink className="size-4" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                {formatBytes(image.fileSizeBytes)}
                {image.width && image.height
                  ? ` · ${image.width} × ${image.height}px`
                  : ""}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Technical: {image.technicalValidationStatus === "PASSED" ? "Technical validation passed" : image.technicalValidationStatus === "FAILED" ? "Technical validation failed" : "Technical validation pending"}
                {" · "}
                Clinical: {image.clinicalValidationStatus === "CLINICIAN_CONFIRMED" ? "Clinician confirmed" : image.clinicalValidationStatus === "BACKEND_VALIDATED" ? "Backend validated" : image.clinicalValidationStatus === "REJECTED" ? "Rejected" : "Clinical confirmation required"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">De-identification: {image.deIdentificationConfirmed ? "Confirmed" : "Not confirmed"} · Quality: {image.qualityConfirmed ? "Confirmed" : "Not confirmed"}</p>
            </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="mt-6 rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
          No clinically confirmed ultrasound images are available.
        </p>
      )}
    </section>
  );
}
