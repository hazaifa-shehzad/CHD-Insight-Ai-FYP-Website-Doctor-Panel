import type {
  ArchiveCaseInput,
  CreateCaseInput,
  UpdateCaseInput,
} from "@/features/cases/types/case.types";
import { z } from "zod";

const optionalTrimmedText = (maximum: number) =>
  z.string().trim().max(maximum).optional();

const baseCaseSchema = z.object({
  patientIdentifier: z
    .string()
    .trim()
    .min(2, "Patient identifier is required")
    .max(40, "Patient identifier is too long"),
  patientName: z
    .string()
    .trim()
    .min(2, "Patient name is required")
    .max(100, "Patient name is too long"),
  maternalAge: z
    .number()
    .int("Maternal age must be a whole number")
    .min(13, "Enter a valid maternal age")
    .max(60, "Enter a valid maternal age"),
  gestationalAgeWeeks: z
    .number()
    .min(10, "Gestational age must be at least 10 weeks")
    .max(42, "Gestational age cannot exceed 42 weeks"),
  studyDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid study date")
    .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00`)), {
      message: "Select a valid study date",
    }),
  referringClinician: z
    .string()
    .trim()
    .min(2, "Referring clinician is required")
    .max(100, "Clinician name is too long"),
  facility: z
    .string()
    .trim()
    .min(2, "Facility is required")
    .max(120, "Facility name is too long"),
  priority: z.enum(["routine", "urgent"]),
  suspectedChdType: optionalTrimmedText(100),
  clinicalNotes: optionalTrimmedText(1500),
});

export const newCaseSchema = baseCaseSchema;

export const editCaseSchema = baseCaseSchema.extend({
  status: z.enum([
    "draft",
    "submitted",
    "under_review",
    "analysis_complete",
    "report_ready",
  ]),
});

export const archiveCaseSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(8, "Provide a short archive reason")
    .max(300, "Archive reason is too long"),
});

export type NewCaseFormValues = Omit<CreateCaseInput, "initialStatus">;
export type EditCaseFormValues = UpdateCaseInput;
export type ArchiveCaseFormValues = ArchiveCaseInput;
