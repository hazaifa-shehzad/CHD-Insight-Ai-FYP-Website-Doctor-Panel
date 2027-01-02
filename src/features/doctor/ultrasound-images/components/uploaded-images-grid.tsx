"use client";

import { useId, useState } from "react";
import { FiAlertTriangle, FiCheck, FiMaximize2 } from "react-icons/fi";
import { buttonStyles } from "@/components/ui/button-styles";
import { controlStyles } from "@/components/ui/field-styles";
import { StoredImagePreview } from "@/features/ultrasound-images/components/ultrasound-image-preview";
import { formatFileSize } from "@/features/doctor/case-files/utils/file-content";
import {
  ULTRASOUND_VIEW_OPTIONS,
  getViewLabel,
} from "@/features/ultrasound-images/constants/upload.constants";
import type {
  CardiacView,
  ImageConfirmation,
  UltrasoundImageRecord,
} from "@/features/ultrasound-images/types/ultrasound-image.types";

interface UploadedImagesGridProps {
  images: UltrasoundImageRecord[];
  views: readonly CardiacView[];
  onView: (image: UltrasoundImageRecord) => void;
  onReplace: (image: UltrasoundImageRecord) => void;
  onRemove: (image: UltrasoundImageRecord) => void;
  /** Resolves to true only when the server has saved the answers. */
  onConfirm: (
    image: UltrasoundImageRecord,
    input: ImageConfirmation,
  ) => Promise<boolean>;
  busy?: boolean;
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
  views,
  onView,
  onReplace,
  onRemove,
  onConfirm,
  busy = false,
  readOnly = false,
}: UploadedImagesGridProps) {
  return (
    <ul className="grid items-start gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {images.map((image, index) => {
        const viewLabel = getViewLabel(image.cardiacView);
        const editable = !readOnly && !image.readOnly;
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
              <StoredImagePreview
                image={image}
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
              <p className="mt-3 font-semibold text-foreground">
                Image {index + 1}: {viewLabel}
              </p>
              <p className="text-sm text-muted-foreground">
                {formatFileSize(image.sizeBytes)}, {image.width} ×{" "}
                {image.height} px
              </p>

              {editable && image.usedInAnalysis ? (
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  An earlier analysis used this image, so its answers are
                  locked. You can still replace or remove it.
                </p>
              ) : editable ? (
                <ImageConfirmationForm
                  key={image.updatedAt}
                  image={image}
                  views={views}
                  busy={busy}
                  onConfirm={onConfirm}
                />
              ) : null}
            </div>

            {editable ? (
              <div className="flex gap-1 border-t border-border p-1.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onReplace(image)}
                  aria-label={`Replace image ${index + 1}`}
                  className={`${buttonStyles.quiet} flex-1`}
                >
                  Replace
                </button>
                <button
                  type="button"
                  disabled={busy}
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

/** Starts from the saved answers, so a new or replaced image starts with none. */
function ImageConfirmationForm({
  image,
  views,
  busy,
  onConfirm,
}: {
  image: UltrasoundImageRecord;
  views: readonly CardiacView[];
  busy: boolean;
  onConfirm: UploadedImagesGridProps["onConfirm"];
}) {
  const viewId = useId();
  const [cardiacView, setCardiacView] = useState(image.cardiacView);
  const [confirmed, setConfirmed] = useState({
    fetalCardiacUltrasoundConfirmed: image.fetalCardiacUltrasoundConfirmed,
    deIdentificationConfirmed: image.deIdentificationConfirmed,
    qualityConfirmed: image.qualityConfirmed,
  });
  const saved = image.clinicalValidationStatus !== "CONFIRMATION_REQUIRED";
  const [editing, setEditing] = useState(!saved);
  const [saving, setSaving] = useState(false);
  const ready =
    cardiacView !== "UNKNOWN_OR_UNSUPPORTED" &&
    Object.values(confirmed).every(Boolean);

  async function submit() {
    setSaving(true);
    if ((await onConfirm(image, { cardiacView, ...confirmed })) && saved)
      setEditing(false);
    setSaving(false);
  }

  if (!editing)
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        className={`${buttonStyles.quiet} -ml-3 mt-2`}
      >
        Change answers
      </button>
    );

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
          disabled={saving}
          onChange={(event) =>
            setCardiacView(event.target.value as CardiacView)
          }
          className={`h-12 ${controlStyles}`}
        >
          <option value="UNKNOWN_OR_UNSUPPORTED">Choose a view</option>
          {ULTRASOUND_VIEW_OPTIONS.filter((option) =>
            views.includes(option.value),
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
              disabled={saving}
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
        disabled={saving || busy || (!ready && !saved)}
        onClick={() => void submit()}
        className={`${buttonStyles.primary} w-full`}
      >
        {saving
          ? "Saving…"
          : ready || !saved
            ? "Confirm image"
            : "Withdraw confirmation"}
      </button>
    </div>
  );
}
