import { z } from "zod";

export const ultrasoundViewTypeSchema = z.enum([
  "four_chamber",
  "three_vessel",
  "outflow_tract",
  "aortic_arch",
  "ductal_arch",
  "other",
  "unclassified",
]);

export const ultrasoundImageRecordSchema = z.object({
  id: z.string().min(1),
  caseId: z.string().min(1),
  displayName: z.string().min(1),
  mimeType: z.string().min(1),
  sizeBytes: z.number().int().nonnegative(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  viewType: ultrasoundViewTypeSchema,
  url: z.string().min(1),
  uploadedAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const ultrasoundImagesResponseSchema = z.object({
  data: z.array(ultrasoundImageRecordSchema),
});
