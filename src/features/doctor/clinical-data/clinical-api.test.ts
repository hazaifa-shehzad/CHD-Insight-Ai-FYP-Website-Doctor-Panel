import { afterEach, expect, it, vi } from "vitest";
import { apiClient } from "@/lib/api-client";
import { casesApi } from "../cases/api/cases.api";
import { clinicalDataApi } from "./api/clinical-data.api";
import { emptyEligibility } from "./utils/clinical-form.utils";
import { ApiError } from "@/lib/api-error";

const id = "10000000-0000-4000-8000-000000000001";
const timestamp = "2026-01-01T00:00:00+00:00";
const record = {
  id: "20000000-0000-4000-8000-000000000001",
  caseId: id,
  createdAt: timestamp,
  updatedAt: timestamp,
  values: { ageYears: [23, null, 23] },
  status: "draft",
  eligibility: emptyEligibility,
  completionPercentage: 33,
  modelFieldCoveragePercentage: 100 / 26,
};
const payload = { mode: "draft" as const, values: record.values };
function allow(
  status:
    "draft" | "archived" | "processing" | "completed" | "failed" = "draft",
) {
  vi.spyOn(casesApi, "getCase").mockResolvedValue({
    id,
    studyDate: "2026-01-01",
    referringClinician: "A",
    facility: "B",
    priority: "urgent",
    caseReference: "CHD-TEST",
    status,
    imageCount: 0,
    createdAt: timestamp,
    updatedAt: timestamp,
    timeline: [],
  });
}
afterEach(() => {
  vi.restoreAllMocks();
});

it("distinguishes no record and forwards read cancellation", async () => {
  const signal = new AbortController().signal;
  const get = vi
    .spyOn(apiClient, "get")
    .mockResolvedValue({ status: 200, data: { data: null } });
  expect(await clinicalDataApi.get(id, signal)).toEqual({ data: null });
  expect(get).toHaveBeenCalledWith("/cases/" + id + "/clinical-data", {
    signal,
  });
});
it.each([
  {},
  { data: { ...record, caseId: record.id } },
  { data: { ...record, updatedAt: "invalid" } },
  { data: { ...record, eligibility: {} } },
  { data: { ...record, modelFieldCoveragePercentage: 101 } },
  { data: { ...record, values: { ageYears: [true] } } },
])("fails closed on invalid reply %#", async (data) => {
  vi.spyOn(apiClient, "get").mockResolvedValue({ status: 200, data });
  await expect(clinicalDataApi.get(id)).rejects.toMatchObject({
    kind: "invalid",
  });
});
it("uses a single representation and confirmed server response for failed-case edits", async () => {
  allow("failed");
  const put = vi
    .spyOn(apiClient, "put")
    .mockResolvedValue({
      status: 200,
      data: { data: record, message: "Saved" },
    });
  const result = await clinicalDataApi.save(id, payload);
  expect(put).toHaveBeenCalledWith("/cases/" + id + "/clinical-data", payload);
  expect(result.data).toEqual(record);
});
it.each(["completed", "archived", "processing"] as const)(
  "guards %s",
  async (status) => {
    allow(status);
    const put = vi.spyOn(apiClient, "put");
    await expect(clinicalDataApi.save(id, payload)).rejects.toMatchObject({
      status: 409,
    });
    expect(put).not.toHaveBeenCalled();
  },
);
it("guards stale clinical forms and rejects client-supplied approval", async () => {
  allow();
  vi.spyOn(apiClient, "get").mockResolvedValue({
    status: 200,
    data: { data: record },
  });
  const put = vi.spyOn(apiClient, "put");
  await expect(
    clinicalDataApi.save(id, payload, undefined, null),
  ).rejects.toMatchObject({ status: 409 });
  await expect(
    clinicalDataApi.save(id, { ...payload, ...{ approved: true } }),
  ).rejects.toMatchObject({ status: 422 });
  expect(put).not.toHaveBeenCalled();
});
it.each([401, 403, 404, 409, 422, 429, 500, 503])(
  "does not replay HTTP %i",
  async (status) => {
    allow();
    const put = vi
      .spyOn(apiClient, "put")
      .mockRejectedValue(new ApiError("http", "Request failed.", status));
    await expect(clinicalDataApi.save(id, payload)).rejects.toMatchObject({
      status,
    });
    expect(put).toHaveBeenCalledTimes(1);
  },
);
it("rejects unconfirmed writes", async () => {
  allow();
  vi.spyOn(apiClient, "put").mockResolvedValue({
    status: 200,
    data: { data: null, message: "Saved" },
  });
  await expect(clinicalDataApi.save(id, payload)).rejects.toMatchObject({
    kind: "invalid",
  });
});
