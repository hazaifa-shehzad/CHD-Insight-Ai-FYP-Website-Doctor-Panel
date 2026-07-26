import { describe, expect, it } from "vitest";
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

  it("flags outcomes greater than pregnancies", () => {
    expect(getPregnancyHistoryInconsistency({ pregnancies: 1, vaginalBirths: 1, miscarriages: 1 })).toBeDefined();
  });
});
