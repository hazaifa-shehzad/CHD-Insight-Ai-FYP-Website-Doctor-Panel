import type {
  ArchiveCaseInput,
  CreateCaseInput,
  UpdateCaseInput,
} from "@/features/cases/types/case.types";
import { z } from "zod";

const optionalTrimmedText = (maximum: number) =>
  z.string().trim().max(maximum).optional();

const baseCaseSchema = z.object({
  studyDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid study date")
    .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00`)), {
      message: "Select a valid study date",
    })
    .refine((value) => new Date(`${value}T00:00:00`).getTime() <= Date.now(), {
      message: "The study date can't be in the future",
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
  clinicalNotes: optionalTrimmedText(1500),
});

export const newCaseSchema = baseCaseSchema;

export const editCaseSchema = baseCaseSchema;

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
