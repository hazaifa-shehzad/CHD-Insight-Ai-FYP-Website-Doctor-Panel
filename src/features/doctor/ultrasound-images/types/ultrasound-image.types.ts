export type UltrasoundImageStatus = "queued" | "validating" | "uploading" | "ready" | "error";
export type CardiacView = "FOUR_CHAMBER" | "THREE_VESSEL_TRACHEA" | "LEFT_VENTRICULAR_OUTFLOW_TRACT" | "RIGHT_VENTRICULAR_OUTFLOW_TRACT" | "UNKNOWN_OR_UNSUPPORTED";
export type UltrasoundViewType = CardiacView;
export type TechnicalValidationStatus = "PENDING" | "PASSED" | "FAILED";
export type ClinicalValidationStatus = "CONFIRMATION_REQUIRED" | "CLINICIAN_CONFIRMED" | "BACKEND_VALIDATED" | "REJECTED";
export type UltrasoundImageValidationCode = "unsupported_type" | "unsupported_extension" | "file_too_large" | "empty_file" | "invalid_signature" | "unreadable_image" | "duplicate_file" | "dimensions_too_small" | "image_limit_exceeded";
export interface UltrasoundImageValidationError { code: UltrasoundImageValidationCode; message: string; fileName?: string; }

export interface UltrasoundImageRecord {
  id: string; imageId: string; fileId: string; caseId: string; displayName: string; safeDisplayName: string; originalFilename?: string; mimeType: string; sizeBytes: number; fileSize: number; width: number; height: number; checksum?: string; cardiacView: CardiacView; viewType: CardiacView; technicalValidationStatus: TechnicalValidationStatus; clinicalValidationStatus: ClinicalValidationStatus; fetalCardiacUltrasoundConfirmed: boolean; deIdentificationConfirmed: boolean; qualityConfirmed: boolean; url: string; uploadedBy: string; uploadStatus: "READY"; usedInAnalysis: boolean; analysisId?: string; readOnly: boolean; uploadedAt: string; updatedAt: string;
}
export interface PendingUltrasoundImage { clientId: string; file: File; previewUrl: string; status: UltrasoundImageStatus; progress: number; width?: number; height?: number; errors: UltrasoundImageValidationError[]; }
export interface UltrasoundImagesResponse { data: UltrasoundImageRecord[]; }
export interface UltrasoundImageResponse { data: UltrasoundImageRecord; message: string; }
export interface RemoveUltrasoundImageResponse { message: string; }
export interface UploadUltrasoundImageVariables { file: File; viewType?: CardiacView; cardiacView?: CardiacView; fetalCardiacUltrasoundConfirmed?: boolean; deIdentificationConfirmed?: boolean; qualityConfirmed?: boolean; signal?: AbortSignal; onProgress?: (progress: number) => void; }
export interface ReplaceUltrasoundImageVariables extends UploadUltrasoundImageVariables { imageId: string; }
export interface ImagePreviewDetails { url: string; width: number; height: number; }
export interface UploadRequirements { minimumImages: number; maximumImages: number; maximumFileSizeBytes: number; minimumWidth: number; minimumHeight: number; allowedMimeTypes: string[]; supportedCardiacViews: CardiacView[]; provisional: boolean; }
