import type { ClinicalCase } from "@/features/cases/types/case.types";

export type CaseWriteArea =
  | "case_information"
  | "clinical_data"
  | "ultrasound_images"
  | "supporting_documents"
  | "retry_analysis"
  | "create_revision"
  | "restore_case";

export interface CasePermissions {
  canEditCaseInformation: boolean;
  canEditClinicalData: boolean;
  canChangeUltrasoundImages: boolean;
  canChangeSupportingDocuments: boolean;
  canRetryAnalysis: boolean;
  canCreateRevision: boolean;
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
          "Inputs can be edited. Any change will recalculate analysis readiness.",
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
        message:
          "Finalized analysis inputs and prediction are immutable. Create a revised analysis to make corrections.",
      };
    case "failed": {
      const resolution = clinicalCase.failureResolution;
      const correctionAllowed = resolution?.allowInputCorrection ?? false;
      return {
        canEditCaseInformation: correctionAllowed,
        canEditClinicalData: correctionAllowed,
        canChangeUltrasoundImages: correctionAllowed,
        canChangeSupportingDocuments: correctionAllowed,
        canRetryAnalysis: resolution?.allowRetry ?? false,
        canCreateRevision: false,
        canRestoreCase: false,
        message:
          resolution?.message ??
          "This failure has no authorized correction or retry action.",
      };
    }
    case "archived":
      return {
        ...denyWrites(),
        canRestoreCase: clinicalCase.canRestore ?? false,
        message:
          "Archived cases are read-only. An authorized restore is required before editing.",
      };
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
