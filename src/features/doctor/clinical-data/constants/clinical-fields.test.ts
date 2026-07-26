import { describe, expect, it } from "vitest";
import { CLINICAL_FIELD_SCHEMA, HEREDITARY_HISTORY_OPTIONS, PATHOLOGICAL_HISTORY_OPTIONS, PHARMACOLOGICAL_HISTORY_OPTIONS } from "./clinical-fields.constants";

describe("CARDIUM clinical schema", () => {
  it("contains the 26 model variables plus optional notes", () => {
    expect(CLINICAL_FIELD_SCHEMA).toHaveLength(27);
    expect(CLINICAL_FIELD_SCHEMA.filter((field) => field.key !== "clinicalNotes")).toHaveLength(26);
    expect(CLINICAL_FIELD_SCHEMA.map((field) => field.key)).not.toContain("fetalHeartRateBpm");
  });

  it("requires only the approved minimum model inputs", () => {
    expect(CLINICAL_FIELD_SCHEMA.filter((field) => field.requiredForAnalysis).map((field) => field.key)).toEqual([
      "ageYears", "gestationalAgeWeeks", "gestationalWeekOfImaging",
    ]);
  });

  it("keeps provisional history vocabularies separate", () => {
    expect(HEREDITARY_HISTORY_OPTIONS).not.toEqual(PATHOLOGICAL_HISTORY_OPTIONS);
    expect(PHARMACOLOGICAL_HISTORY_OPTIONS.map((option) => option.value)).not.toContain("diabetes");
  });
});
