import { z } from "zod";

export const cardiacViewSchema = z.enum([
  "FOUR_CHAMBER",
  "THREE_VESSEL_TRACHEA",
  "LEFT_VENTRICULAR_OUTFLOW_TRACT",
  "RIGHT_VENTRICULAR_OUTFLOW_TRACT",
  "UNKNOWN_OR_UNSUPPORTED",
]);

const count = z.int().positive();
const timestamp = z.iso.datetime({ offset: true });

/** One reader for the limits in app/core/config.py. Nothing is assumed when it fails. */
export const uploadRequirementsSchema = z.object({
  minimumImages: count,
  maximumImages: count,
  maximumFileSizeBytes: count,
  minimumWidth: count,
  minimumHeight: count,
  allowedMimeTypes: z.array(z.enum(["image/png", "image/jpeg"])).min(1),
  supportedCardiacViews: z.array(cardiacViewSchema).min(1),
  provisional: z.boolean(),
  // Missing from a server that was started before these were published.
  maximumPixels: count.optional(),
  maximumDocumentSizeBytes: count.optional(),
  allowedDocumentMimeTypes: z
    .array(z.enum(["application/pdf", "image/png", "image/jpeg"]))
    .min(1)
    .optional(),
});

// The reply also carries a download link and the uploader's id. Neither is read:
// files are requested by case and image id only.
export const ultrasoundImageSchema = z.object({
  id: z.uuid(),
  caseId: z.uuid(),
  mimeType: z.enum(["image/png", "image/jpeg"]),
  sizeBytes: count,
  width: count,
  height: count,
  checksum: z.string().nullish(),
  cardiacView: cardiacViewSchema,
  technicalValidationStatus: z.enum(["PENDING", "PASSED", "FAILED"]),
  clinicalValidationStatus: z.enum([
    "CONFIRMATION_REQUIRED",
    "CLINICIAN_CONFIRMED",
    "BACKEND_VALIDATED",
    "REJECTED",
  ]),
  fetalCardiacUltrasoundConfirmed: z.boolean(),
  deIdentificationConfirmed: z.boolean(),
  qualityConfirmed: z.boolean(),
  uploadStatus: z.literal("READY"),
  usedInAnalysis: z.boolean(),
  readOnly: z.boolean(),
  uploadedAt: timestamp,
  updatedAt: timestamp,
});

export const imageConfirmationSchema = z.strictObject({
  cardiacView: cardiacViewSchema,
  fetalCardiacUltrasoundConfirmed: z.boolean(),
  deIdentificationConfirmed: z.boolean(),
  qualityConfirmed: z.boolean(),
});
