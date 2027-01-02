// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";
import { doctorSession } from "@/auth/doctor-session";
import { ApiError } from "@/lib/api-error";
import { CASE_QUERY_KEYS } from "../cases/constants/case.constants";
import { ANALYSIS_QUERY_KEYS } from "../analyses/constants/analysis.constants";
import { ClinicalDataForm } from "./components/clinical-data-form";
import { CLINICAL_FIELD_SCHEMA } from "./constants/clinical-fields.constants";
import { clinicalDataApi } from "./api/clinical-data.api";
import { clinicalDataQueryKey } from "./hooks/use-clinical-data";
import { emptyEligibility } from "./utils/clinical-form.utils";
import type {
  ClinicalDataRecord,
  SaveClinicalDataResponse,
} from "./types/clinical-data.types";

const id = "10000000-0000-4000-8000-000000000001";
const time = "2026-01-01T00:00:00Z";
const saved: ClinicalDataRecord = {
  caseId: id,
  id: "20000000-0000-4000-8000-000000000001",
  status: "draft",
  values: { ageYears: [0, null, 0] },
  createdAt: time,
  updatedAt: time,
  completionPercentage: 33,
  modelFieldCoveragePercentage: 100 / 26,
  eligibility: { ...emptyEligibility, singletonPregnancyConfirmed: false },
};
// jsdom has no layout, so it does not provide this.
Element.prototype.scrollIntoView = () => {};
let client = new QueryClient();
const root = (record: ClinicalDataRecord | null, readOnly = false) => (
  <QueryClientProvider client={client}>
    <ClinicalDataForm
      record={record}
      fields={[...CLINICAL_FIELD_SCHEMA]}
      caseId={id}
      readOnly={readOnly}
    />
  </QueryClientProvider>
);
afterEach(() => {
  cleanup();
  client.clear();
  client = new QueryClient();
  vi.restoreAllMocks();
});
const age = () => screen.getByLabelText("Maternal age") as HTMLInputElement;
function fill() {
  fireEvent.change(age(), { target: { value: "29.5" } });
  return screen.getByText("Save draft");
}

it("hydrates positions, no automatic submission, and protects edits against a refetch", () => {
  const save = vi.spyOn(clinicalDataApi, "save");
  const view = render(root(saved));
  expect(age().value).toBe("0");
  expect(
    (screen.getByLabelText(/observation 2/) as HTMLInputElement).value,
  ).toBe("");
  fill();
  view.rerender(root({ ...saved, updatedAt: "2026-01-02T00:00:00Z" }));
  expect(age().value).toBe("29.5");
  expect(screen.getByText(/Discard local edits/)).toBeTruthy();
  expect(save).not.toHaveBeenCalled();
});
it("keeps read-only records locked", () => {
  render(root(saved, true));
  expect(age().matches(":disabled")).toBe(true);
  expect(screen.queryByText("Save draft")).toBeNull();
});
it("does not discard local work or navigate on a timeout", async () => {
  const save = vi
    .spyOn(clinicalDataApi, "save")
    .mockRejectedValue(new ApiError("timeout", "Timed out"));
  render(root(saved));
  const button = fill();
  fireEvent.click(button);
  fireEvent.click(button);
  await screen.findByText(/could not be confirmed/);
  expect(save).toHaveBeenCalledTimes(1);
  expect(age().value).toBe("29.5");
  expect(client.getQueryData(clinicalDataQueryKey(id))).toBeUndefined();
});
it("resets from the server and invalidates readiness and case details", async () => {
  vi.spyOn(clinicalDataApi, "save").mockResolvedValue({
    data: saved,
    message: "Saved",
  });
  const keys = [
    ANALYSIS_QUERY_KEYS.readiness(id),
    CASE_QUERY_KEYS.detail(id),
    CASE_QUERY_KEYS.lists(),
  ];
  for (const key of keys) client.setQueryData(key, {});
  render(root(null));
  fireEvent.click(fill());
  await waitFor(() =>
    expect(client.getQueryData(clinicalDataQueryKey(id))).toEqual({
      data: saved,
    }),
  );
  for (const key of keys)
    expect(client.getQueryState(key)?.isInvalidated).toBe(true);
  expect(age().value).toBe("0");
});
it("drops late clinical writes after the account has been discarded", async () => {
  let finish!: (value: SaveClinicalDataResponse) => void;
  const save = vi.spyOn(clinicalDataApi, "save").mockImplementation(
    () =>
      new Promise((res) => {
        finish = res;
      }),
  );
  const view = render(root(null));
  fireEvent.click(fill());
  await waitFor(() => expect(save).toHaveBeenCalledOnce());
  await act(async () => {
    doctorSession(client).passwordChanged();
    view.unmount();
    finish({ data: saved, message: "Saved" });
  });
  expect(client.getQueryData(clinicalDataQueryKey(id))).toBeUndefined();
});

const withCodes = CLINICAL_FIELD_SCHEMA.map((field) =>
  field.sourceCodes
    ? {
        ...field,
        allowedOptions: [
          ...(field.allowedOptions ?? []),
          ...field.sourceCodes.map((value) => ({
            value,
            label: "Source code " + value,
          })),
          { value: "not_recorded", label: "Not recorded" },
        ],
      }
    : field,
);
function open(values: ClinicalDataRecord["values"]) {
  render(
    <QueryClientProvider client={client}>
      <ClinicalDataForm
        record={{ ...saved, values }}
        fields={withCodes}
        caseId={id}
      />
    </QueryClientProvider>,
  );
}
const go = (section: string) =>
  fireEvent.change(screen.getByLabelText("Section"), {
    target: { value: section },
  });

it("never offers unverified source codes, including physical activity 3", () => {
  open({});
  for (const section of ["lifestyle-screening", "risks-screening"]) {
    go(section);
    expect(screen.queryByLabelText(/Source code/)).toBeNull();
    expect(screen.getAllByLabelText("Not recorded").length).toBeGreaterThan(2);
  }
});
it("keeps a source code that is already on the record visible after another answer is tried", () => {
  open({ physicalActivity: 3 });
  go("lifestyle-screening");
  const code = () => screen.getByLabelText("Source code 3") as HTMLInputElement;
  expect(code().checked).toBe(true);
  const group = code().closest("[role=radiogroup]") as HTMLElement;
  fireEvent.click(group.querySelector('input[value="yes"]')!);
  expect(code().checked).toBe(false);
  fireEvent.click(code());
  expect(code().checked).toBe(true);
});
it("does not leave an empty looking box invalid after a section change", async () => {
  const save = vi
    .spyOn(clinicalDataApi, "save")
    .mockReturnValue(new Promise(() => {}));
  open({ ageYears: 30 });
  fireEvent.change(age(), { target: { value: "abc" } });
  fireEvent.click(screen.getByText("Save draft"));
  expect(save).not.toHaveBeenCalled();
  go("hemogram-results");
  go("maternal-information");
  expect(age().value).toBe("");
  fireEvent.focus(age());
  fireEvent.click(screen.getByText("Save draft"));
  await waitFor(() => expect(save).toHaveBeenCalled());
  expect(save.mock.calls[0][1].values).toEqual({ ageYears: null });
});
