import Link from "next/link";
import { FiAlertTriangle, FiCheck, FiImage } from "react-icons/fi";
import { buttonStyles } from "@/components/ui/button-styles";
import type {
  ImageReviewSummary,
  UltrasoundReviewImage,
} from "@/features/analyses/types/analysis.types";
import { ULTRASOUND_VIEW_OPTIONS } from "@/features/ultrasound-images/constants/upload.constants";

interface ImageReviewProps {
  images: ImageReviewSummary;
  editHref?: string;
}

const getViewName = (image: UltrasoundReviewImage) =>
  ULTRASOUND_VIEW_OPTIONS.find(({ value }) => value === image.cardiacView)
    ?.label ?? image.viewLabel;

/** What is still wrong with an image, in plain words. Empty when it is ready. */
function getProblems(image: UltrasoundReviewImage): string[] {
  const problems: string[] = [];
  if (image.technicalValidationStatus === "FAILED")
    problems.push("The file check failed");
  else if (image.technicalValidationStatus !== "PASSED")
    problems.push("The file check has not finished");
  if (image.cardiacView === "UNKNOWN_OR_UNSUPPORTED")
    problems.push("The heart view is not supported");
  if (image.clinicalValidationStatus === "REJECTED")
    problems.push("The image was rejected");
  else if (
    image.clinicalValidationStatus !== "CLINICIAN_CONFIRMED" &&
    image.clinicalValidationStatus !== "BACKEND_VALIDATED"
  )
    problems.push("You have not confirmed this image yet");
  if (!image.deIdentificationConfirmed)
    problems.push("Not confirmed as anonymized");
  if (!image.qualityConfirmed) problems.push("Image quality not confirmed");
  return problems;
}

export function ImageReview({ images, editHref }: ImageReviewProps) {
  return (
    <section
      className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-7"
      aria-labelledby="image-review-title"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="image-review-title"
            className="text-xl font-semibold text-foreground"
          >
            Ultrasound images
          </h2>
          <p className="mt-1 text-[0.9375rem] leading-6 text-muted-foreground">
            {images.acceptedImages} of {images.images.length} ready for
            analysis.
          </p>
        </div>
        {editHref ? (
          <Link
            href={editHref}
            aria-label="Edit ultrasound images"
            className={`${buttonStyles.secondary} shrink-0`}
          >
            Edit
          </Link>
        ) : null}
      </div>

      {images.images.length > 0 ? (
        <ul className="mt-5 grid gap-5 border-t border-border pt-5 sm:grid-cols-2 xl:grid-cols-1">
          {images.images.map((image, index) => {
            const problems = getProblems(image);

            return (
              <li key={image.id}>
                <a
                  href={image.previewUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open ${getViewName(image)} in a new tab`}
                  className="flex aspect-[16/10] items-center justify-center overflow-hidden rounded-lg bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {image.previewUrl ? (
                    <span
                      className="h-full w-full bg-contain bg-center bg-no-repeat"
                      style={{
                        backgroundImage: `url(${JSON.stringify(image.previewUrl)})`,
                      }}
                    />
                  ) : (
                    <FiImage
                      className="size-10 text-white/60"
                      aria-hidden="true"
                    />
                  )}
                </a>
                <p className="mt-3 font-semibold text-foreground">
                  Image {index + 1}: {getViewName(image)}
                </p>
                {problems.length === 0 ? (
                  <p className="mt-0.5 flex items-center gap-1.5 text-[0.9375rem] leading-6 text-emerald-800">
                    <FiCheck className="size-4 shrink-0" aria-hidden="true" />
                    Checked and confirmed
                  </p>
                ) : (
                  <ul className="mt-0.5 text-[0.9375rem] leading-6 text-amber-900">
                    {problems.map((problem) => (
                      <li key={problem} className="flex items-start gap-1.5">
                        <FiAlertTriangle
                          className="mt-1 size-4 shrink-0"
                          aria-hidden="true"
                        />
                        {problem}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-5 border-t border-border pt-5 text-[0.9375rem] text-muted-foreground">
          No ultrasound images have been added yet.
        </p>
      )}
    </section>
  );
}
