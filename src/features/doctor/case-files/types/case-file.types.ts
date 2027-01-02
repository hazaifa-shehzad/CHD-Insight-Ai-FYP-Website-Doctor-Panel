import { z } from "zod";

export const documentCategories = [
  { value: "REFERRAL_REPORT", label: "Referral report" },
  { value: "PREVIOUS_ULTRASOUND_REPORT", label: "Previous ultrasound report" },
  { value: "CLINICAL_REPORT", label: "Clinical report" },
  { value: "LABORATORY_REPORT", label: "Laboratory report" },
  { value: "OTHER", label: "Other supporting document" },
] as const;
export type SupportingDocumentCategory =
  (typeof documentCategories)[number]["value"];

// originalFilename is a label made by the server, never the name on the doctor's device.
// The download link in the reply is not read: files are requested by id only.
export const caseFileSchema = z.object({
  fileId: z.uuid(),
  caseId: z.uuid(),
  category: z.literal("SUPPORTING_DOCUMENT"),
  originalFilename: z.string().regex(/^[\w-]+\.(?:pdf|png|jpg)$/),
  displayTitle: z.string().min(1),
  mimeType: z.enum(["application/pdf", "image/png", "image/jpeg"]),
  fileSize: z.int().positive(),
  uploadedAt: z.iso.datetime({ offset: true }),
  uploadStatus: z.literal("READY"),
  readOnly: z.boolean(),
  checksum: z.string().nullish(),
  documentCategory: z.enum(documentCategories.map(({ value }) => value)),
});
export type CaseFileRecord = z.infer<typeof caseFileSchema>;

export interface UploadSupportingDocumentInput {
  caseId: string;
  file: File;
  displayTitle: string;
  documentCategory: SupportingDocumentCategory;
  signal?: AbortSignal;
  onProgress?: (progress: number) => void;
}
