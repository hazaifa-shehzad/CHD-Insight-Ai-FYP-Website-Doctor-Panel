import type { UltrasoundImageRecord } from "@/features/doctor/ultrasound-images/types/ultrasound-image.types";

export function isImageEligibleForAnalysis(image: UltrasoundImageRecord): boolean {
  return image.technicalValidationStatus === "PASSED" &&
    (image.clinicalValidationStatus === "CLINICIAN_CONFIRMED" || image.clinicalValidationStatus === "BACKEND_VALIDATED") &&
    image.cardiacView !== "UNKNOWN_OR_UNSUPPORTED" && image.fetalCardiacUltrasoundConfirmed &&
    image.deIdentificationConfirmed && image.qualityConfirmed;
}
