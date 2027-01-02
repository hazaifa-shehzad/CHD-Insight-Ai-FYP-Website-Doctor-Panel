import { describe, expect, it } from "vitest";
import { CLINICAL_FIELD_SCHEMA } from "./constants/clinical-fields.constants";
import {
  bindClinicalFields,
  type ClinicalHistoryOptionsResponse,
  type ClinicalSchemaResponse,
} from "./api/clinical-schema.api";
import {
  clinicalValuesSchema,
  clinicalDraftSchema,
  clinicalDataSchema,
  recordSchema,
} from "./schemas/clinical-data.schema";
import { clinicalChanges, emptyEligibility } from "./utils/clinical-form.utils";
import {
  calculateFormProgress,
  isClinicalValuePresent,
} from "./utils/calculate-form-progress";
import { parseObservation } from "./utils/number-limits";
import { toggleHistorySelection } from "./utils/history-selection.utils";
import {
  getClinicalSummaryItems,
  getClinicalNotes,
} from "../reports/utils/report.utils";
import {
  formatClinicalValue,
  formatSavedField,
} from "./utils/clinical-display.utils";

const vocabulary: ClinicalHistoryOptionsResponse = {
  source: "backend",
  options: (["HEREDITARY", "PATHOLOGICAL", "PHARMACOLOGICAL"] as const).flatMap(
    (category) =>
      ["none", ...Array.from({ length: 10 }, (_, i) => category + i)].map(
        (key) => ({ key, label: key, category, active: true }),
      ),
  ),
};
const schema: ClinicalSchemaResponse = {
  schemaVersion: "fold2_backend_validation_v1",
  fields: CLINICAL_FIELD_SCHEMA.filter((f) => f.key !== "clinicalNotes").map(
    (f) => ({
      ...f,
      modelMappingKey: f.rawDatasetKey,
      integerOnly: !!f.integerOnly,
      provisional: true,
      allowedOptions:
        f.sourceCodes?.map((value) => ({
          value,
          label: "Source code " + value,
        })) ??
        vocabulary.options
          .filter(
            (o) => o.category === f.rawDatasetKey.split("_")[0].toUpperCase(),
          )
          .map((o) => ({ label: o.label, value: o.key })),
    }),
  ),
};
const fields = bindClinicalFields(schema, vocabulary);
const draft = clinicalValuesSchema(fields, false);
describe("validated clinical contract", () => {
  it.each(fields)("accepts and clears $key", (field) => {
    const value =
      field.inputType === "number-array"
        ? [1.5, null].slice(0, field.maximumItems)
        : field.inputType === "multiselect"
          ? [field.allowedOptions?.[1].value]
          : field.inputType === "textarea"
            ? "Documentation"
            : 0;
    expect(draft.parse({ [field.key]: value })).toEqual({ [field.key]: value });
    expect(draft.parse({ [field.key]: null })).toEqual({ [field.key]: null });
  });
  it.each(fields.filter((f) => f.maximumItems))("limits $key", (field) => {
    const items = Array.from({ length: field.maximumItems! }, (_, i) =>
      field.inputType === "multiselect"
        ? field.allowedOptions?.[i + 1].value
        : 0,
    );
    expect(draft.safeParse({ [field.key]: items }).success).toBe(true);
    expect(draft.safeParse({ [field.key]: [...items, items[0]] }).success).toBe(
      false,
    );
  });
  it.each(fields.filter((f) => f.sourceCodes))(
    "accepts only known categories for $key",
    (field) => {
      for (const code of field.sourceCodes!)
        expect(draft.parse({ [field.key]: code })).toEqual({
          [field.key]: code,
        });
      for (const bad of [true, 42, "0", "other"])
        expect(draft.safeParse({ [field.key]: bad }).success).toBe(false);
    },
  );
  it("rejects drift and a vocabulary fallback", () => {
    const invalid = structuredClone(schema);
    invalid.fields[0].rawDatasetKey = "maternal_age";
    expect(() => bindClinicalFields(invalid, vocabulary)).toThrow();
    expect(() =>
      bindClinicalFields(schema, { ...vocabulary, options: [] }),
    ).toThrow();
  });
  it("preserves positions duplicates and scalar zero", () => {
    const values = {
      ageYears: [0, null, 0],
      gestationalAgeWeeks: 0,
      gestationalWeekOfImaging: [null, 20.5],
    };
    expect(clinicalDataSchema.parse(values)).toEqual(values);
    expect(calculateFormProgress(values)).toBe(100);
    expect(calculateFormProgress({ ...values, ageYears: [null, null] })).toBe(
      67,
    );
    expect(
      clinicalDataSchema.safeParse({ ...values, ageYears: [null, null] })
        .success,
    ).toBe(false);
    expect(formatClinicalValue(values.ageYears)).toBe("0, Not recorded, 0");
    expect(isClinicalValuePresent(false)).toBe(true);
    for (const v of [undefined, null, [], [null], -1, "NA", "not_recorded"])
      expect(isClinicalValuePresent(v)).toBe(false);
  });
  it.each(["NaN", "Infinity", "1e309", "0x10", "2 3", "12xx", "-1"])(
    "rejects malformed or reserved measurements %s",
    (value) => {
      expect(
        draft.safeParse({ hemoglobin: parseObservation(value) }).success,
      ).toBe(false);
    },
  );
  it("keeps absence distinct from missing and checks the history group", () => {
    for (const v of [
      ["NA"],
      ["none_recorded"],
      ["unknown"],
      ["none", "HEREDITARY0"],
      ["PATHOLOGICAL0"],
    ])
      expect(draft.safeParse({ hereditaryHistory: v }).success).toBe(false);
    for (const v of [null, [], ["none"], ["HEREDITARY0"]])
      expect(draft.parse({ hereditaryHistory: v }).hereditaryHistory).toEqual(
        v,
      );
    expect(toggleHistorySelection(["none"], "none")).toEqual([]);
  });
  it("separates documentation from required progress and prohibits unrelated fields", () => {
    expect(calculateFormProgress({ clinicalNotes: "Notes" })).toBe(0);
    expect(
      clinicalDraftSchema.safeParse({ clinicalNotes: "a".repeat(5001) })
        .success,
    ).toBe(false);
    for (const key of [
      "diagnosis",
      "approval",
      "researchConsent",
      "additionalFields",
      "caseId",
    ])
      expect(draft.safeParse({ [key]: true }).success).toBe(false);
  });
  it("keeps missing summaries distinct from zero, preserves notes and labels source codes", () => {
    const values = {
      pregnancies: 0,
      ageYears: [27, null, 27],
      physicalActivity: 0,
      clinicalNotes: "one_word",
    };
    const items = Object.fromEntries(getClinicalSummaryItems(values));
    expect(items["Pregnancy history"]).toContain(
      "Vaginal births · Not recorded",
    );
    expect(items["Maternal age"]).toBe("27, Not recorded, 27");
    expect(getClinicalNotes(values)).toEqual(["one_word"]);
    expect(formatSavedField(values, "physicalActivity")).toBe("Source code 0");
  });
  it("sends sparse changes without resetting eligibility or copying notes to a second payload", () => {
    const previous = recordSchema.parse({
      id: "10000000-0000-4000-8000-000000000001",
      caseId: "10000000-0000-4000-8000-000000000002",
      createdAt: "2026-01-01T00:00:00+00:00",
      updatedAt: "2026-01-01T01:00:00+01:00",
      status: "draft",
      completionPercentage: 33,
      modelFieldCoveragePercentage: 100 / 26,
      values: { ageYears: [28, null, 28], clinicalNotes: "Note" },
      eligibility: {
        singletonPregnancyConfirmed: true,
        prenatalFetalCardiacExamConfirmed: false,
      },
    });
    expect(
      clinicalChanges(
        previous,
        { ...previous.values, clinicalNotes: null },
        previous.eligibility,
        "draft",
      ),
    ).toEqual({ mode: "draft", values: { clinicalNotes: null } });
    expect(
      clinicalChanges(
        previous,
        { ageYears: null, pregnancies: 0 },
        { ...previous.eligibility, singletonPregnancyConfirmed: null },
        "draft",
      ),
    ).toEqual({
      mode: "draft",
      values: { ageYears: null, pregnancies: 0 },
      eligibility: { singletonPregnancyConfirmed: null },
    });
    expect(
      clinicalChanges(
        null,
        {},
        { ...emptyEligibility, prenatalFetalCardiacExamConfirmed: false },
        "draft",
      ).eligibility,
    ).toEqual({ prenatalFetalCardiacExamConfirmed: false });
  });
});

it("opens older saved spellings but still blocks them from being submitted again", () => {
  const record = {
    id: "10000000-0000-4000-8000-000000000001",
    caseId: "10000000-0000-4000-8000-000000000002",
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
    status: "draft",
    completionPercentage: 0,
    modelFieldCoveragePercentage: 0,
    eligibility: emptyEligibility,
    values: {
      ageYears: [28, -1, 28],
      pregnancies: -1,
      tobaccoUse: "YES",
      alcoholUse: "NOT_RECORDED",
      thromboembolicRisk: "moderate",
      hereditaryHistory: ["retired_term"],
    },
  };
  const { values } = recordSchema.parse(record);
  expect(values).toEqual({
    ageYears: [28, null, 28],
    pregnancies: null,
    tobaccoUse: "yes",
    alcoholUse: null,
    thromboembolicRisk: "moderate",
    hereditaryHistory: ["retired_term"],
  });
  expect(formatSavedField(values, "thromboembolicRisk")).toBe("moderate");
  const issues = draft.safeParse(values).error?.issues.map((i) => i.path[0]);
  expect(issues).toEqual(["thromboembolicRisk", "hereditaryHistory"]);
  expect(
    recordSchema.safeParse({ ...record, values: { ageYears: "28" } }).success,
  ).toBe(false);
});
