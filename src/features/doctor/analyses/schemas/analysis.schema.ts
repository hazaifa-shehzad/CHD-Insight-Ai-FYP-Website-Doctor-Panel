import { z } from "zod";
import { ultrasoundImageSchema } from "@/features/ultrasound-images/schemas/ultrasound-image.schema";

const stamp = z.iso.datetime({ offset: true });
const snapshot = z.object({
  id: z.uuid(),
  capturedAt: stamp,
  clinicalValues: z
    .record(
      z.string(),
      z.union([
        z.number(),
        z.string(),
        z.array(z.number().nullable()),
        z.array(z.string()),
      ]),
    )
    .refine((v) => !("clinicalNotes" in v)),
  ultrasoundImageIds: z
    .array(z.uuid())
    .min(1)
    .refine((ids) => new Set(ids).size === ids.length),
  clinicalPreprocessingVersion: z.string().min(1),
  imagePreprocessingVersion: z.string().min(1).optional(),
});

export const analysisStatusSchema = z.enum([
  "DRAFT",
  "READY",
  "QUEUED",
  "VALIDATING",
  "PREPROCESSING",
  "IMAGE_ANALYSIS",
  "CLINICAL_ANALYSIS",
  "FUSION",
  "EXPLAINABILITY",
  "COMPLETED",
  "FAILED",
  "CANCELLED",
]);

export const analysisSchema = z
  .object({
    id: z.uuid(),
    caseId: z.uuid(),
    caseReference: z.string().min(1),
    status: analysisStatusSchema,
    progress: z.number().min(0).max(100),
    currentStep: z.string().min(1),
    message: z.string().min(1),
    canRetry: z.boolean(),
    createdAt: stamp,
    updatedAt: stamp,
    startedAt: stamp.optional(),
    completedAt: stamp.optional(),
    errorCode: z.string().optional(),
    errorMessage: z.string().optional(),
    version: z.number().int().positive(),
    inputSnapshot: snapshot.optional(),
  })
  .refine(
    (row) =>
      (!row.canRetry || (row.status === "FAILED" && !!row.inputSnapshot)) &&
      (row.status !== "COMPLETED" ||
        (!!row.completedAt && row.progress === 100 && !!row.inputSnapshot)),
  );

export const readinessItemSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  description: z.string().min(1),
  status: z.enum(["COMPLETE", "INCOMPLETE", "WARNING"]),

  actionLabel: z.string().optional(),
});

export const clinicalReviewFieldSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  value: z.string(),
  unit: z.string().optional(),
  category: z.string().optional(),
});

export const clinicalReviewSummarySchema = z.object({
  completedFields: z.number().int().nonnegative(),
  requiredFields: z.number().int().positive(),
  lastUpdatedAt: stamp,
  fields: z.array(clinicalReviewFieldSchema),
});

export const ultrasoundReviewImageSchema = z.object({
  id: z.uuid(),
  filename: z.string().min(1),
  viewLabel: z.string().min(1),
  fileSizeBytes: z.number().int().nonnegative(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  ...ultrasoundImageSchema.pick({
    cardiacView: true,
    technicalValidationStatus: true,
    clinicalValidationStatus: true,
    deIdentificationConfirmed: true,
    qualityConfirmed: true,
  }).shape,
});

export const imageReviewSummarySchema = z.object({
  acceptedImages: z.number().int().nonnegative(),
  requiredImages: z.number().int().positive(),
  lastUpdatedAt: stamp,
  images: z.array(ultrasoundReviewImageSchema),
});

export const analysisReadinessSchema = z
  .object({
    caseId: z.uuid(),
    caseReference: z.string().min(1),
    ready: z.boolean(),
    checkedAt: stamp,
    items: z.array(readinessItemSchema).min(1),
    blockers: z.array(z.string().trim().min(1)),
    warnings: z.array(z.string().trim().min(1)),
    clinical: clinicalReviewSummarySchema,
    images: imageReviewSummarySchema,
    eligibility: z.object({
      singletonPregnancyConfirmed: z.boolean().nullable(),
      prenatalFetalCardiacExamConfirmed: z.boolean().nullable(),
    }),
  })
  .refine(
    ({ ready, blockers, items, images, eligibility, clinical }) =>
      ready === (blockers.length === 0) &&
      clinical.completedFields === clinical.fields.length &&
      clinical.completedFields <= clinical.requiredFields &&
      images.acceptedImages <= images.images.length &&
      new Set(images.images.map((i) => i.id)).size === images.images.length &&
      (!ready ||
        (items.every((i) => i.status !== "INCOMPLETE") &&
          images.acceptedImages >= images.requiredImages &&
          images.acceptedImages === images.images.length &&
          eligibility.singletonPregnancyConfirmed &&
          eligibility.prenatalFetalCardiacExamConfirmed)),
  );

export const startAnalysisInputSchema = z.object({
  caseId: z.uuid(),
  acknowledgementAccepted: z.literal(true),
  singletonPregnancyConfirmed: z.literal(true),
  prenatalFetalCardiacExamConfirmed: z.literal(true),
});

export const retryAnalysisInputSchema = z.object({
  analysisId: z.uuid(),
  reason: z.string().trim().max(500).optional(),
});
