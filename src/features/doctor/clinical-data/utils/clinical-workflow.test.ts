import { describe, expect, it } from "vitest";
import {
  clinicalDataSchema,
  clinicalDraftSchema,
} from "../schemas/clinical-data.schema";
import { formatClinicalValue } from "./clinical-display.utils";
import { toggleHistorySelection } from "./history-selection.utils";
import { getPregnancyHistoryInconsistency } from "./pregnancy-history-validation";

describe("clinical workflow helpers", () => {
  it("keeps confirmed absence mutually exclusive", () => {
    expect(toggleHistorySelection(["diabetes"], "none")).toEqual(["none"]);
    expect(toggleHistorySelection(["none"], "hypertension")).toEqual([
      "hypertension",
    ]);
  });

  it("formats optional blanks and enums for review", () => {
    expect(formatClinicalValue(undefined)).toBe("Not recorded");
    expect(formatClinicalValue(false)).toBe("No");
  });

  it("keeps notes as the doctor typed them", () => {
    expect(formatClinicalValue("seen at first visit")).toBe(
      "seen at first visit",
    );
  });

  it("uses transport limits instead of unverified clinical ranges", () => {
    const valid = {
      ageYears: 14,
      gestationalAgeWeeks: 10,
      gestationalWeekOfImaging: 42,
    };
    expect(clinicalDataSchema.safeParse(valid).success).toBe(true);
    expect(
      clinicalDataSchema.safeParse({ ...valid, ageYears: 55 }).success,
    ).toBe(true);

    for (const patch of [
      { ageYears: 13 },
      { ageYears: 56 },
      { gestationalAgeWeeks: 9 },
      { gestationalWeekOfImaging: 43 },
      { hematocrit: 101 },
    ])
      expect(clinicalDataSchema.safeParse({ ...valid, ...patch }).success).toBe(
        true,
      );
    for (const wrong of [
      { pregnancies: 1.5 },
      { ageYears: Infinity },
      { platelets: [1, 2, 3] },
      { pregnancies: 1, miscarriages: 2 },
    ]) {
      expect(clinicalDataSchema.safeParse({ ...valid, ...wrong }).success).toBe(
        false,
      );
      expect(clinicalDraftSchema.safeParse(wrong).success).toBe(false);
    }
    expect(clinicalDraftSchema.safeParse({}).success).toBe(true);
  });

  it("flags outcomes greater than pregnancies", () => {
    expect(
      getPregnancyHistoryInconsistency({
        pregnancies: 1,
        vaginalBirths: 1,
        miscarriages: 1,
      }),
    ).toBeDefined();
  });
});
