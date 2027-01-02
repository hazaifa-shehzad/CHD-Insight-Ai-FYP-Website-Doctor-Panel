import { describe, expect, it } from "vitest";

import {
  assertCaseWriteAllowed,
  getCasePermissions,
} from "./case-permissions";

describe("case editing permissions", () => {
  it.each(["draft", "ready_for_analysis"] as const)(
    "allows all input edits for %s",
    (status) => {
      const permissions = getCasePermissions({ status });
      expect(permissions.canEditCaseInformation).toBe(true);
      expect(permissions.canEditClinicalData).toBe(true);
      expect(permissions.canChangeUltrasoundImages).toBe(true);
      expect(permissions.canChangeSupportingDocuments).toBe(true);
    },
  );

  it.each(["processing", "archived"] as const)(
    "locks all inputs for %s",
    (status) => {
      const permissions = getCasePermissions({ status });
      expect(permissions.canEditCaseInformation).toBe(false);
      expect(permissions.canEditClinicalData).toBe(false);
      expect(permissions.canChangeUltrasoundImages).toBe(false);
      expect(permissions.canChangeSupportingDocuments).toBe(false);
    },
  );

  it("keeps completed inputs immutable and permits only a revision", () => {
    const permissions = getCasePermissions({ status: "completed" });
    expect(permissions.canEditCaseInformation).toBe(false);
    expect(permissions.canCreateRevision).toBe(true);
    expect(() =>
      assertCaseWriteAllowed({ status: "completed" }, "clinical_data"),
    ).toThrow(/immutable/i);
  });

  it("uses the failure resolution for correction and retry", () => {
    const permissions = getCasePermissions({
      status: "failed",
      failureResolution: {
        code: "INPUT_INVALID",
        message: "Correct invalid inputs.",
        allowInputCorrection: true,
        allowRetry: false,
      },
    });
    expect(permissions.canEditClinicalData).toBe(true);
    expect(permissions.canRetryAnalysis).toBe(false);
  });

  it("allows file corrections on a failed case, as the server does", () => {
    const permissions = getCasePermissions({ status: "failed" });
    expect(permissions.canChangeUltrasoundImages).toBe(true);
    expect(permissions.canChangeSupportingDocuments).toBe(true);
  });

  it("allows restore only when an archived case grants it", () => {
    expect(
      getCasePermissions({ status: "archived", canRestore: true })
        .canRestoreCase,
    ).toBe(true);
    expect(
      getCasePermissions({ status: "archived", canRestore: false })
        .canRestoreCase,
    ).toBe(false);
  });
});
