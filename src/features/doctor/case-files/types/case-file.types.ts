export const FILE_CATEGORIES = [
  "ULTRASOUND_IMAGE",
  "SUPPORTING_DOCUMENT",
  "EXPLAINABILITY_IMAGE",
  "GENERATED_REPORT",
] as const;

export type FileCategory = (typeof FILE_CATEGORIES)[number];
export type UploadStatus = "QUEUED" | "UPLOADING" | "READY" | "FAILED";
export type SupportingDocumentCategory =
  | "REFERRAL_REPORT"
  | "PREVIOUS_ULTRASOUND_REPORT"
  | "CLINICAL_REPORT"
  | "LABORATORY_REPORT"
  | "OTHER";

export interface CaseFileRecord {
  fileId: string;
  caseId: string;
  category: FileCategory;
  originalFilename: string;
  displayTitle: string;
  mimeType: string;
  fileSize: number;
  uploadedBy: string;
  uploadedAt: string;
  uploadStatus: UploadStatus;
  usedInAnalysis: boolean;
  analysisId?: string;
  readOnly: boolean;
  checksum?: string;
  previewUrl?: string;
  documentCategory?: SupportingDocumentCategory;
}

export interface UploadSupportingDocumentInput {
  caseId: string;
  file: File;
  displayTitle: string;
  documentCategory: SupportingDocumentCategory;
  onProgress?: (progress: number) => void;
}
