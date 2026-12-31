import { describe, expect, it } from "vitest";
import { clinicalDataSchema, clinicalDraftSchema } from "../schemas/clinical-data.schema";
import { formatClinicalValue } from "./clinical-display.utils";
import { toggleHistorySelection } from "./history-selection.utils";
import { getPregnancyHistoryInconsistency } from "./pregnancy-history-validation";

describe("clinical workflow helpers", () => {
  it("keeps None recorded mutually exclusive", () => {
    expect(toggleHistorySelection(["diabetes"], "none_recorded")).toEqual(["none_recorded"]);
    expect(toggleHistorySelection(["none_recorded"], "hypertension")).toEqual(["hypertension"]);
  });

  it("formats optional blanks and enums for review", () => {
    expect(formatClinicalValue(undefined)).toBe("Not recorded");
    expect(formatClinicalValue("none_recorded")).toBe("None recorded");
  });

  it("keeps notes as the doctor typed them", () => {
    expect(formatClinicalValue("seen at first visit")).toBe("seen at first visit");
  });

  it("rejects numbers outside the limits and accepts the limits themselves", () => {
    const valid = { ageYears: 14, gestationalAgeWeeks: 10, gestationalWeekOfImaging: 42 };
    expect(clinicalDataSchema.safeParse(valid).success).toBe(true);
    expect(clinicalDataSchema.safeParse({ ...valid, ageYears: 55 }).success).toBe(true);

    for (const wrong of [{ ageYears: 13 }, { ageYears: 56 }, { gestationalAgeWeeks: 9 }, { gestationalWeekOfImaging: 43 }, { pregnancies: 1.5 }, { hematocrit: 101 }]) {
      expect(clinicalDataSchema.safeParse({ ...valid, ...wrong }).success).toBe(false);
      expect(clinicalDraftSchema.safeParse(wrong).success).toBe(false);
    }
    expect(clinicalDraftSchema.safeParse({}).success).toBe(true);
  });

  it("flags outcomes greater than pregnancies", () => {
    expect(getPregnancyHistoryInconsistency({ pregnancies: 1, vaginalBirths: 1, miscarriages: 1 })).toBeDefined();
  });
});
