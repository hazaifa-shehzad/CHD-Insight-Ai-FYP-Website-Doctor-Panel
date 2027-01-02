import type { ClinicalCase } from "@/features/cases/types/case.types";

export type CaseWriteArea =
  | "case_information"
  | "clinical_data"
  | "ultrasound_images"
  | "supporting_documents"
  | "retry_analysis"
  | "create_revision"
  | "archive_case"
  | "restore_case";

export interface CasePermissions {
  canEditCaseInformation: boolean;
  canEditClinicalData: boolean;
  canChangeUltrasoundImages: boolean;
  canChangeSupportingDocuments: boolean;
  canRetryAnalysis: boolean;
  canCreateRevision: boolean;
  canArchiveCase: boolean;
  canRestoreCase: boolean;
  message: string;
}

type PermissionCase = Pick<
  ClinicalCase,
  "status" | "failureResolution" | "canRestore"
>;

export function getCasePermissions(
  clinicalCase: PermissionCase,
): CasePermissions {
  const editable = {
    canEditCaseInformation: true,
    canEditClinicalData: true,
    canChangeUltrasoundImages: true,
    canChangeSupportingDocuments: true,
    canRetryAnalysis: false,
    canCreateRevision: false,
    canArchiveCase: true,
    canRestoreCase: false,
  };

  switch (clinicalCase.status) {
    case "draft":
      return {
        ...editable,
        message: "Draft inputs can be edited.",
      };
    case "ready_for_analysis":
      return {
        ...editable,
        message:
          "Case information can be edited. Changes to the study date or facility require a new readiness check.",
      };
    case "processing":
      return {
        ...denyWrites(),
        message:
          "Analysis is processing. Case information and analysis inputs are locked.",
      };
    case "completed":
      return {
        ...denyWrites(),
        canCreateRevision: true,
        canArchiveCase: true,
        message:
          "Finalized analysis inputs and prediction are immutable. Create a new draft revision to make corrections.",
      };
    case "failed": {
      const resolution = clinicalCase.failureResolution;
      return {
        canEditCaseInformation: true,
        canEditClinicalData: true,
        canChangeUltrasoundImages: true,
        canChangeSupportingDocuments: true,
        canRetryAnalysis: resolution?.allowRetry ?? false,
        canCreateRevision: true,
        canArchiveCase: true,
        canRestoreCase: false,
        message:
          "Inputs can be corrected. Analysis actions depend on the failure.",
      };
    }
    case "archived":
      return {
        ...denyWrites(),
        canCreateRevision: true,
        canRestoreCase: clinicalCase.canRestore === true,
        message:
          "Archived cases are read-only. An authorized restore is required before editing.",
      };
    default:
      return { ...denyWrites(), message: "Case actions are unavailable." };
  }
}

function denyWrites() {
  return {
    canEditCaseInformation: false,
    canEditClinicalData: false,
    canChangeUltrasoundImages: false,
    canChangeSupportingDocuments: false,
    canRetryAnalysis: false,
    canCreateRevision: false,
    canArchiveCase: false,
    canRestoreCase: false,
  };
}

const permissionByArea: Record<
  CaseWriteArea,
  keyof Omit<CasePermissions, "message">
> = {
  case_information: "canEditCaseInformation",
  clinical_data: "canEditClinicalData",
  ultrasound_images: "canChangeUltrasoundImages",
  supporting_documents: "canChangeSupportingDocuments",
  retry_analysis: "canRetryAnalysis",
  create_revision: "canCreateRevision",
  archive_case: "canArchiveCase",
  restore_case: "canRestoreCase",
};

export function assertCaseWriteAllowed(
  clinicalCase: PermissionCase,
  area: CaseWriteArea,
): void {
  const permissions = getCasePermissions(clinicalCase);
  if (!permissions[permissionByArea[area]]) {
    throw new Error(permissions.message);
  }
}
