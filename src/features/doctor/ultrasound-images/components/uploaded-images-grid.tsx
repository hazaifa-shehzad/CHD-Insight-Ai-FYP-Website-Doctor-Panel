"use client";

import { useId, useState } from "react";
import { FiAlertTriangle, FiCheck, FiMaximize2 } from "react-icons/fi";
import { buttonStyles } from "@/components/ui/button-styles";
import { controlStyles } from "@/components/ui/field-styles";
import { UltrasoundImagePreview } from "@/features/ultrasound-images/components/ultrasound-image-preview";
import {
  ULTRASOUND_VIEW_OPTIONS,
  formatFileSize,
} from "@/features/ultrasound-images/constants/upload.constants";
import type { UltrasoundImageRecord } from "@/features/ultrasound-images/types/ultrasound-image.types";

type ConfirmInput = {
  cardiacView: UltrasoundImageRecord["cardiacView"];
  fetalCardiacUltrasoundConfirmed: boolean;
  deIdentificationConfirmed: boolean;
  qualityConfirmed: boolean;
};

interface UploadedImagesGridProps {
  images: UltrasoundImageRecord[];
  onView: (image: UltrasoundImageRecord) => void;
  onReplace: (image: UltrasoundImageRecord) => void;
  onRemove: (image: UltrasoundImageRecord) => void;
  onConfirm?: (image: UltrasoundImageRecord, input: ConfirmInput) => void;
  readOnly?: boolean;
}

type ImageStatus = { label: string; tone: "good" | "wait" | "bad" };

function getImageStatus(image: UltrasoundImageRecord): ImageStatus {
  if (image.technicalValidationStatus === "FAILED")
    return { label: "File check failed", tone: "bad" };
  if (image.technicalValidationStatus !== "PASSED")
    return { label: "File check running", tone: "wait" };
  if (image.clinicalValidationStatus === "REJECTED")
    return { label: "Rejected", tone: "bad" };
  if (image.clinicalValidationStatus === "CONFIRMATION_REQUIRED")
    return { label: "Needs your confirmation", tone: "wait" };
  if (image.cardiacView === "UNKNOWN_OR_UNSUPPORTED")
    return { label: "View not supported", tone: "bad" };
  if (image.clinicalValidationStatus === "BACKEND_VALIDATED")
    return { label: "Checked by the system", tone: "good" };
  return { label: "Confirmed", tone: "good" };
}

const toneStyles: Record<ImageStatus["tone"], string> = {
  good: "bg-emerald-50 text-emerald-800",
  wait: "bg-amber-50 text-amber-900",
  bad: "bg-red-50 text-red-800",
};

const CONFIRMATIONS = [
  {
    key: "fetalCardiacUltrasoundConfirmed",
    label: "This is a fetal heart ultrasound",
  },
  {
    key: "deIdentificationConfirmed",
    label: "No name, ID or date can be seen",
  },
  { key: "qualityConfirmed", label: "The image is clear enough to review" },
] as const;

export function UploadedImagesGrid({
  images,
  onView,
  onReplace,
  onRemove,
  onConfirm,
  readOnly = false,
}: UploadedImagesGridProps) {
  return (
    <ul className="grid items-start gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {images.map((image, index) => {
        const viewLabel =
          ULTRASOUND_VIEW_OPTIONS.find(
            (option) => option.value === image.cardiacView,
          )?.label ?? "Unknown or unsupported";
        const status = getImageStatus(image);
        const StatusIcon = status.tone === "good" ? FiCheck : FiAlertTriangle;

        return (
          <li
            key={image.id}
            className="overflow-hidden rounded-xl border border-border bg-card"
          >
            <button
              type="button"
              onClick={() => onView(image)}
              className="relative block w-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              aria-label={`View image ${index + 1} larger`}
            >
              <UltrasoundImagePreview
                src={image.url}
                alt={`Image ${index + 1}, ${viewLabel}`}
                className="aspect-[4/3]"
              />
              <span className="absolute bottom-2.5 right-2.5 grid size-9 place-items-center rounded-lg bg-white/90 text-navy">
                <FiMaximize2 className="size-4" aria-hidden="true" />
              </span>
            </button>

            <div className="p-4">
              <p
                className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-semibold ${toneStyles[status.tone]}`}
              >
                <StatusIcon className="size-4 shrink-0" aria-hidden="true" />
                {status.label}
              </p>
              <p
                className="mt-3 font-semibold text-foreground"
                title={image.safeDisplayName}
              >
                Image {index + 1}: {viewLabel}
              </p>
              <p className="text-sm text-muted-foreground">
                {formatFileSize(image.fileSize)}, {image.width} × {image.height}{" "}
                px
              </p>

              {!readOnly &&
              onConfirm &&
              image.clinicalValidationStatus === "CONFIRMATION_REQUIRED" ? (
                <ImageConfirmation image={image} onConfirm={onConfirm} />
              ) : null}
            </div>

            {!readOnly ? (
              <div className="flex gap-1 border-t border-border p-1.5">
                <button
                  type="button"
                  onClick={() => onReplace(image)}
                  aria-label={`Replace image ${index + 1}`}
                  className={`${buttonStyles.quiet} flex-1`}
                >
                  Replace
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(image)}
                  aria-label={`Remove image ${index + 1}`}
                  className={`${buttonStyles.quietDanger} flex-1`}
                >
                  Remove
                </button>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

function ImageConfirmation({
  image,
  onConfirm,
}: {
  image: UltrasoundImageRecord;
  onConfirm: NonNullable<UploadedImagesGridProps["onConfirm"]>;
}) {
  const viewId = useId();
  const [cardiacView, setCardiacView] = useState(image.cardiacView);
  const [confirmed, setConfirmed] = useState({
    fetalCardiacUltrasoundConfirmed: false,
    deIdentificationConfirmed: false,
    qualityConfirmed: false,
  });
  const ready =
    cardiacView !== "UNKNOWN_OR_UNSUPPORTED" &&
    Object.values(confirmed).every(Boolean);

  return (
    <div className="mt-4 space-y-3 border-t border-border pt-4">
      <div>
        <label
          htmlFor={viewId}
          className="mb-1.5 block text-[0.9375rem] font-semibold text-foreground"
        >
          Which heart view is this?
        </label>
        <select
          id={viewId}
          value={cardiacView}
          onChange={(event) =>
            setCardiacView(
              event.target.value as UltrasoundImageRecord["cardiacView"],
            )
          }
          className={`h-12 ${controlStyles}`}
        >
          <option value="UNKNOWN_OR_UNSUPPORTED">Choose a view</option>
          {ULTRASOUND_VIEW_OPTIONS.filter(
            (option) => option.value !== "UNKNOWN_OR_UNSUPPORTED",
          ).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        {CONFIRMATIONS.map(({ key, label }) => (
          <label
            key={key}
            className="flex min-h-10 cursor-pointer items-center gap-3 text-[0.9375rem] leading-snug text-foreground"
          >
            <input
              type="checkbox"
              className="size-5 shrink-0 accent-primary"
              checked={confirmed[key]}
              onChange={(event) =>
                setConfirmed((current) => ({
                  ...current,
                  [key]: event.target.checked,
                }))
              }
            />
            {label}
          </label>
        ))}
      </div>
      <button
        type="button"
        disabled={!ready}
        onClick={() => onConfirm(image, { cardiacView, ...confirmed })}
        className={`${buttonStyles.primary} w-full`}
      >
        Confirm image
      </button>
    </div>
  );
}
