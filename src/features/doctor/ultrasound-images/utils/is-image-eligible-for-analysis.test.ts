import { describe, expect, it } from "vitest";
import { isImageEligibleForAnalysis } from "./is-image-eligible-for-analysis";
import type { UltrasoundImageRecord } from "../types/ultrasound-image.types";

const image: UltrasoundImageRecord = {
  id: "image-1", imageId: "image-1", fileId: "file-1", caseId: "case-1", displayName: "safe.jpg", safeDisplayName: "safe.jpg", originalFilename: "patient-name.jpg", mimeType: "image/jpeg", sizeBytes: 100, fileSize: 100, width: 300, height: 300, cardiacView: "FOUR_CHAMBER", viewType: "FOUR_CHAMBER", technicalValidationStatus: "PASSED", clinicalValidationStatus: "CLINICIAN_CONFIRMED", fetalCardiacUltrasoundConfirmed: true, deIdentificationConfirmed: true, qualityConfirmed: true, url: "blob:test", uploadedBy: "Doctor", uploadStatus: "READY", usedInAnalysis: false, readOnly: false, uploadedAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z",
};

describe("ultrasound analysis eligibility", () => {
  it("requires both technical and clinical confirmation", () => {
    expect(isImageEligibleForAnalysis(image)).toBe(true);
    expect(isImageEligibleForAnalysis({ ...image, clinicalValidationStatus: "CONFIRMATION_REQUIRED" })).toBe(false);
    expect(isImageEligibleForAnalysis({ ...image, cardiacView: "UNKNOWN_OR_UNSUPPORTED" })).toBe(false);
  });
});
