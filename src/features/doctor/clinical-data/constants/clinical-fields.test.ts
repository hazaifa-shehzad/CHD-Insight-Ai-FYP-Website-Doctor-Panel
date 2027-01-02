import { describe, expect, it } from "vitest";
import { CLINICAL_FIELD_SCHEMA } from "./clinical-fields.constants";

describe("CARDIUM clinical schema", () => {
  it("contains the 26 model variables plus optional notes", () => {
    expect(CLINICAL_FIELD_SCHEMA).toHaveLength(27);
    expect(
      CLINICAL_FIELD_SCHEMA.filter((field) => field.key !== "clinicalNotes"),
    ).toHaveLength(26);
    expect(CLINICAL_FIELD_SCHEMA.map((field) => field.key)).not.toContain(
      "fetalHeartRateBpm",
    );
  });

  it("requires only the three clinical form fields", () => {
    expect(
      CLINICAL_FIELD_SCHEMA.filter((field) => field.requiredForCompletion).map(
        (field) => field.key,
      ),
    ).toEqual(["ageYears", "gestationalAgeWeeks", "gestationalWeekOfImaging"]);
  });

  it("binds each history to its own backend category and limit without invented terms", () => {
    expect(
      CLINICAL_FIELD_SCHEMA.filter((f) => f.inputType === "multiselect").map(
        (f) => [f.rawDatasetKey, f.maximumItems, f.allowedOptions],
      ),
    ).toEqual([
      ["hereditary_history", 8, undefined],
      ["pathological_history", 8, undefined],
      ["pharmacological_history", 9, undefined],
    ]);
  });
});
