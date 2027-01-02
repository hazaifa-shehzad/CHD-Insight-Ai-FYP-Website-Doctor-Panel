import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { casesApi } from "./api/cases.api";
import { DEFAULT_CASE_QUERY as query } from "./constants/case.constants";
import {
  archiveCaseSchema,
  caseQuerySchema,
  newCaseSchema,
} from "./schemas/case.schema";
import { getCasePermissions } from "./utils/case-permissions";
import { getCaseResultRange, updateCaseQuery } from "./utils/case-query.utils";
import { formatStudyDate } from "./utils/case-status.utils";
import { caseError } from "./utils/case-errors";

const endpoint = vi.hoisted(() => {
  process.env.NEXT_PUBLIC_API_BASE_URL = "https://api.test/api/v1";
  return "https://api.test/api/v1/cases";
});
const server = setupServer();
beforeAll(() => {
  vi.stubGlobal("document", { cookie: "chd_doctor_csrf=test-only" });
  server.listen({ onUnhandledRequest: "error" });
});
afterEach(() => server.resetHandlers());
afterAll(() => {
  server.close();
  vi.unstubAllGlobals();
});

const id = "10000000-0000-4000-8000-000000000001";
const other = "20000000-0000-4000-8000-000000000002";
const path = endpoint + "/" + id;
const fields = {
  studyDate: "2024-02-29",
  referringClinician: "A",
  facility: "B",
  priority: "urgent" as const,
};
const time = "2026-06-05T15:22:01.123456+05:00";
const draft = {
  ...fields,
  id,
  caseReference: "CHD-EXAMPLE",
  status: "draft",
  imageCount: 0,
  createdAt: time,
  updatedAt: time,
  clinicalNotes: null,
  archivedAt: null,
  archivedFromStatus: null,
  canRestore: false,
  revisionOfCaseId: null,
  failureResolution: null,
  timeline: [
    {
      id: other,
      label: "Case created",
      actor: "Doctor",
      status: "draft",
      description: "",
      occurredAt: time,
    },
  ],
};
const page = { items: [draft], page: 1, pageSize: 10, total: 1, totalPages: 1 };
const current = (patch = {}) =>
  http.get(path, () => HttpResponse.json({ ...draft, ...patch }));

describe("Doctor case contract", () => {
  it.each([
    { facility: " " },
    { referringClinician: "" },
    { studyDate: "2025-02-29" },
    { studyDate: "0000-01-01" },
    { priority: "critical" },
    { facility: "A\nB" },
    { referringClinician: "A".repeat(201) },
    { facility: "B".repeat(251) },
    { clinicalNotes: "C".repeat(5001) },
    { clinicalNotes: "a\u0000b" },
  ])("rejects invalid form input %#", (patch) => {
    expect(newCaseSchema.safeParse({ ...fields, ...patch }).success).toBe(
      false,
    );
  });

  it("accepts the actual field limits, multiline notes and one-character reasons", () => {
    expect(
      newCaseSchema.safeParse({
        ...fields,
        referringClinician: "A".repeat(200),
        facility: "B".repeat(250),
        clinicalNotes: "A\n" + "C".repeat(4998),
      }).success,
    ).toBe(true);
    expect(archiveCaseSchema.parse({ reason: " A " }).reason).toBe("A");
    expect(archiveCaseSchema.safeParse({ reason: " " }).success).toBe(false);
    expect(
      archiveCaseSchema.safeParse({ reason: "a".repeat(501) }).success,
    ).toBe(false);
    expect(formatStudyDate(fields.studyDate)).toBe("Feb 29, 2024");
  });

  it("sends only editable fields and uses server identity, event, timestamp and status", async () => {
    let body;
    server.use(
      http.post(endpoint, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(
          { ...draft, extra: "discard" },
          { status: 201 },
        );
      }),
    );
    const input = {
      ...fields,
      doctor_id: "ignore",
      status: "completed",
      id: other,
      caseReference: "ignore",
    };
    expect(await casesApi.createCase(input)).toEqual(draft);
    expect(body).toEqual(fields);
  });

  it.each([
    { id: other },
    { createdAt: "2026-01-01T11:00:00" },
    { imageCount: -1 },
    { timeline: [{}] },
    { caseReference: "" },
    { status: "unknown" },
  ])("rejects invalid detail %#", async (patch) => {
    server.use(current(patch));
    await expect(casesApi.getCase(id)).rejects.toMatchObject({
      kind: "invalid",
    });
  });

  it("rejects a display reference in a route and an arbitrary status change", async () => {
    await expect(casesApi.getCase(draft.caseReference)).rejects.toMatchObject({
      status: 404,
    });
    await expect(
      casesApi.setWorkflowStatus(id, "completed" as never),
    ).rejects.toMatchObject({ status: 422 });
    expect(casesApi).not.toHaveProperty("deleteDraftCase");
  });

  it("maps a raw page, trimming search and preserving server parameters", async () => {
    const params = {
      ...query,
      search: " ward ",
      priority: "urgent" as const,
      status: "draft" as const,
      sortBy: "studyDate" as const,
      sortDirection: "asc" as const,
    };
    let sent;
    server.use(
      http.get(endpoint, ({ request }) => {
        sent = Object.fromEntries(new URL(request.url).searchParams);
        return HttpResponse.json(page);
      }),
    );
    expect(await casesApi.getCases(params)).toEqual(page);
    expect(sent).toEqual({
      ...params,
      search: "ward",
      page: "1",
      pageSize: "10",
    });
  });

  it.each([
    { totalPages: 0 },
    { page: 2 },
    { pageSize: 20 },
    { total: -1 },
    { items: [draft, draft], total: 2 },
  ])("rejects inconsistent pages %#", async (patch) => {
    server.use(
      http.get(endpoint, () => HttpResponse.json({ ...page, ...patch })),
    );
    await expect(casesApi.getCases(query)).rejects.toMatchObject({
      kind: "invalid",
    });
  });

  it("enforces page, offset and search limits and resets paging for sort or filters", () => {
    for (const patch of [
      { page: 0 },
      { pageSize: 101 },
      { page: 10002 },
      { search: "a".repeat(201) },
      { sortBy: "facility" },
    ]) {
      expect(caseQuerySchema.safeParse({ ...query, ...patch }).success).toBe(
        false,
      );
    }
    for (const patch of [
      { search: "ward" },
      { pageSize: 20 },
      { sortDirection: "asc" as const },
    ]) {
      expect(updateCaseQuery({ ...query, page: 4 }, patch).page).toBe(1);
    }
    expect(getCaseResultRange(3, 10, 21)).toEqual({ start: 21, end: 21 });
  });

  it("distinguishes omitted notes from explicit clearing and rejects stale edits", async () => {
    const bodies: unknown[] = [];
    server.use(
      current(),
      http.put(path, async ({ request }) => {
        bodies.push(await request.json());
        return HttpResponse.json(draft);
      }),
    );
    await casesApi.updateCase(id, fields, time);
    await casesApi.updateCase(id, { ...fields, clinicalNotes: "  " }, time);
    await casesApi.updateCase(id, { ...fields, clinicalNotes: null }, time);
    await expect(
      casesApi.updateCase(id, fields, "older"),
    ).rejects.toMatchObject({ status: 409 });
    expect(bodies).toEqual([
      fields,
      { ...fields, clinicalNotes: null },
      { ...fields, clinicalNotes: null },
    ]);
  });

  it.each([
    ["draft", true, true, false],
    ["ready_for_analysis", true, true, false],
    ["failed", true, true, true],
    ["processing", false, false, false],
    ["completed", false, true, true],
    ["archived", false, false, true],
  ] as const)(
    "implements the %s lifecycle",
    (status, edit, archive, revision) => {
      expect(getCasePermissions({ status, canRestore: true })).toMatchObject({
        canEditCaseInformation: edit,
        canArchiveCase: archive,
        canCreateRevision: revision,
        canRestoreCase: status === "archived",
      });
    },
  );

  it("checks eligibility before writes and reads the actual restored state", async () => {
    server.use(current({ status: "processing" }));
    await expect(
      casesApi.archiveCase(id, { reason: "reason" }),
    ).rejects.toMatchObject({ status: 409 });
    await expect(casesApi.updateCase(id, fields)).rejects.toMatchObject({
      status: 409,
    });
    server.use(
      current({ status: "archived", canRestore: true }),
      http.post(path + "/restore", () =>
        HttpResponse.json({ ...draft, status: "completed" }),
      ),
    );
    expect((await casesApi.restoreCase(id)).status).toBe("completed");
  });

  it.each(["failed", "completed", "archived"])(
    "creates a distinct linked draft from %s",
    async (status) => {
      const revision = {
        ...draft,
        id: other,
        caseReference: "CHD-REVISION",
        revisionOfCaseId: id,
      };
      server.use(
        current({ status }),
        http.post(path + "/revisions", () =>
          HttpResponse.json(revision, { status: 201 }),
        ),
      );
      expect(await casesApi.createRevision(id)).toEqual(revision);
      server.use(
        http.post(path + "/revisions", () =>
          HttpResponse.json(draft, { status: 201 }),
        ),
      );
      await expect(casesApi.createRevision(id)).rejects.toMatchObject({
        kind: "invalid",
      });
    },
  );

  it.each([400, 401, 403, 404, 409, 422, 429, 500, 503])(
    "sanitizes HTTP %i without replay",
    async (status) => {
      let calls = 0;
      server.use(
        http.post(endpoint, () => {
          calls++;
          return HttpResponse.json(
            { detail: "private server error" },
            { status },
          );
        }),
      );
      const error = await casesApi.createCase(fields).catch((e) => e);
      expect(error).toMatchObject({ status });
      expect(caseError(error, true)).not.toContain("private");
      expect(caseError(error, true).includes("could not be confirmed")).toBe(
        status >= 500,
      );
      expect(calls).toBe(1);
    },
  );
});
