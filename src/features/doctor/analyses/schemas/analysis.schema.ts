import { z } from "zod";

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

export const analysisSchema = z.object({
  id: z.string().min(1),
  caseId: z.string().min(1),
  caseReference: z.string().min(1),
  status: analysisStatusSchema,
  progress: z.number().min(0).max(100),
  currentStep: z.string().min(1),
  message: z.string().min(1),
  canRetry: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  startedAt: z.string().datetime().optional(),
  completedAt: z.string().datetime().optional(),
  errorCode: z.string().optional(),
  errorMessage: z.string().optional(),
  version: z.number().int().positive().optional(),
  inputSnapshot: z.any().optional(),
  demonstrationResult: z.enum(["CHD", "NON_CHD"]).optional(),
});

export const readinessItemSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  description: z.string().min(1),
  status: z.enum(["COMPLETE", "INCOMPLETE", "WARNING"]),
  actionHref: z.string().optional(),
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
  lastUpdatedAt: z.string().datetime(),
  fields: z.array(clinicalReviewFieldSchema),
});

export const ultrasoundReviewImageSchema = z.object({
  id: z.string().min(1),
  filename: z.string().min(1),
  viewLabel: z.string().min(1),
  fileSizeBytes: z.number().int().nonnegative(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  previewUrl: z.string().url().optional(),
  cardiacView: z.string().optional(),
  technicalValidationStatus: z.string().optional(),
  clinicalValidationStatus: z.string().optional(),
  deIdentificationConfirmed: z.boolean().optional(),
  qualityConfirmed: z.boolean().optional(),
});

export const imageReviewSummarySchema = z.object({
  acceptedImages: z.number().int().nonnegative(),
  requiredImages: z.number().int().positive(),
  lastUpdatedAt: z.string().datetime(),
  images: z.array(ultrasoundReviewImageSchema),
});

export const analysisReadinessSchema = z.object({
  caseId: z.string().min(1),
  caseReference: z.string().min(1),
  ready: z.boolean(),
  checkedAt: z.string().datetime(),
  items: z.array(readinessItemSchema),
  blockers: z.array(z.string()),
  warnings: z.array(z.string()),
  clinical: clinicalReviewSummarySchema,
  images: imageReviewSummarySchema,
  eligibility: z.object({
    singletonPregnancyConfirmed: z.boolean().nullable(),
    prenatalFetalCardiacExamConfirmed: z.boolean().nullable(),
  }),
});

export const startAnalysisInputSchema = z.object({
  caseId: z.string().min(1),
  acknowledgementAccepted: z.literal(true),
  singletonPregnancyConfirmed: z.literal(true),
  prenatalFetalCardiacExamConfirmed: z.literal(true),
});

export const retryAnalysisInputSchema = z.object({
  analysisId: z.string().min(1),
  reason: z.string().trim().max(500).optional(),
});
