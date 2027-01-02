import { z } from "zod";
import {
  CASE_PRIORITIES,
  CASE_SORT_FIELDS,
  CASE_STATUSES,
} from "../types/case.types";

const date = z.iso
  .date("Select a valid study date")
  .refine((value) => !value.startsWith("0000"), "Select a valid study date");
const priority = z.enum(CASE_PRIORITIES);
const status = z.enum(CASE_STATUSES);
const timestamp = z.iso.datetime({ offset: true });
const safeText = (max: number, multiline = false, preserve = false) =>
  (preserve ? z.string() : z.string().trim())
    .refine(
      (value) => Array.from(value).length <= max,
      `Use at most ${max} characters.`,
    )
    .refine(
      (value) =>
        Array.from(value).every(
          (char) =>
            (multiline && "\t\n\r".includes(char)) ||
            (char >= " " && (char < "\x7f" || char > "\x9f")),
        ),
      "Remove unsupported control characters.",
    );

export const newCaseSchema = z.object({
  studyDate: date,
  referringClinician: safeText(200).min(1, "Referring clinician is required"),
  facility: safeText(250).min(1, "Facility is required"),
  priority,
  clinicalNotes: safeText(5000, true, true).nullish(),
});
export const editCaseSchema = newCaseSchema;
export const archiveCaseSchema = z.object({
  reason: safeText(500, true).min(1, "Provide an archive reason"),
});
export type NewCaseFormValues = z.infer<typeof newCaseSchema>;
export type EditCaseFormValues = z.infer<typeof editCaseSchema>;
export type ArchiveCaseFormValues = z.infer<typeof archiveCaseSchema>;

export const caseQuerySchema = z
  .object({
    search: safeText(200),
    status: z.union([status, z.literal("all")]),
    priority: z.union([priority, z.literal("all")]),
    sortBy: z.enum(CASE_SORT_FIELDS),
    sortDirection: z.enum(["asc", "desc"]),
    page: z.int().positive(),
    pageSize: z.int().min(1).max(100),
  })
  .refine((q) => (q.page - 1) * q.pageSize <= 100_000);

export const caseIdSchema = z.uuid();
const text = z.string().trim().min(1);
export const caseRecordSchema = z.object({
  id: caseIdSchema,
  caseReference: text,
  studyDate: date,
  referringClinician: text,
  facility: text,
  priority,
  status,
  clinicalNotes: z.string().nullish(),
  imageCount: z.int().nonnegative(),
  createdAt: timestamp,
  updatedAt: timestamp,
  archivedAt: timestamp.nullish(),
  archivedFromStatus: status.exclude(["archived"]).nullish(),
  canRestore: z.boolean().nullish(),
  revisionOfCaseId: caseIdSchema.nullish(),
  failureResolution: z
    .object({
      code: text,
      message: text,
      allowInputCorrection: z.boolean(),
      allowRetry: z.boolean(),
    })
    .nullish(),
  timeline: z.array(
    z.object({
      id: caseIdSchema,
      status,
      label: text,
      description: z.string(),
      occurredAt: timestamp,
      actor: z.enum(["Doctor", "System"]),
    }),
  ),
});

export const caseListSchema = z
  .object({
    items: z.array(caseRecordSchema),
    total: z.int().nonnegative(),
    page: z.int().positive(),
    pageSize: z.int().positive(),
    totalPages: z.int().nonnegative(),
  })
  .refine(
    ({ items, total, page, pageSize, totalPages }) =>
      totalPages === Math.ceil(total / pageSize) &&
      items.length ===
        Math.min(pageSize, Math.max(0, total - (page - 1) * pageSize)) &&
      new Set(items.map((item) => item.id)).size === items.length,
  );
