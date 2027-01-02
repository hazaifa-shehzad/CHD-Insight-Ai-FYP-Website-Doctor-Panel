import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, expect, it, vi } from "vitest";
import { analysesApi, UnconfirmedSubmission } from "./api/analyses.api";
import {
  analysisReadinessSchema,
  analysisSchema,
  startAnalysisInputSchema,
} from "./schemas/analysis.schema";
import { completedResult } from "../results/hooks/use-analysis-result";

const api = vi.hoisted(
  () => (process.env.NEXT_PUBLIC_API_BASE_URL = "https://api.test/api/v1"),
);
import type { Analysis, AnalysisReadiness } from "./types/analysis.types";
const uid = (n: number) =>
  "00000000-0000-4000-8000-" + String(n).padStart(12, "0");
const caseId = uid(1),
  at = "2026-01-01T05:00:00+05:00";
const eligibility = {
  singletonPregnancyConfirmed: true,
  prenatalFetalCardiacExamConfirmed: true,
} as const;
const input = {
  caseId,
  ...eligibility,
  acknowledgementAccepted: true,
} as const;
const review: AnalysisReadiness = {
  caseId,
  caseReference: "Test",
  ready: true,
  reviewVersion: "a".repeat(64),
  checkedAt: at,
  eligibility,
  blockers: [],
  warnings: ["Research only"],
  items: [
    { id: "ready", status: "COMPLETE", label: "Ready", description: "Checked" },
  ],
  clinical: {
    lastUpdatedAt: at,
    completedFields: 1,
    requiredFields: 26,
    fields: [{ id: "ageYears", label: "Age", value: "[30,null]" }],
  },
  images: {
    acceptedImages: 1,
    requiredImages: 1,
    lastUpdatedAt: at,
    images: [
      {
        id: uid(5),
        filename: "test.png",
        viewLabel: "FOUR_CHAMBER",
        cardiacView: "FOUR_CHAMBER",
        fileSizeBytes: 3,
        technicalValidationStatus: "PASSED",
        clinicalValidationStatus: "CLINICIAN_CONFIRMED",
        deIdentificationConfirmed: true,
        qualityConfirmed: true,
      },
    ],
  },
};
const attempt: Analysis = {
  id: uid(2),
  caseId,
  caseReference: "Test",
  createdAt: at,
  updatedAt: at,
  version: 1,
  status: "QUEUED",
  progress: 0,
  currentStep: "Queued",
  message: "Queued for research inference.",
  canRetry: false,
  inputSnapshot: {
    id: uid(4),
    capturedAt: at,
    clinicalValues: { ageYears: [30, null], pregnancies: 0 },
    ultrasoundImageIds: [uid(5)],
    clinicalPreprocessingVersion: "test",
  },
};
const failed: Analysis = {
  ...attempt,
  status: "FAILED",
  canRetry: true,
  completedAt: at,
};
const done: Analysis = {
  ...attempt,
  status: "COMPLETED",
  progress: 100,
  completedAt: at,
};

const server = setupServer();
it("rejects missing or contradictory binary results", async () => {
  const result = {
    id: uid(8),
    caseId,
    caseReference: done.caseReference,
    analysisId: done.id,
    prediction: "CHD",
    predictionScore: 0.1,
    selectedThreshold: 0.4,
    evaluatedBranch: "fold2",
    clinicalUse: "RESEARCH_ONLY_NOT_VALIDATED_FOR_DIAGNOSIS",
    disclaimer: "Research",
    reportAvailable: false,
    model: {
      name: "Test",
      version: "1",
      preprocessingVersion: "test",
      supportedClasses: ["CHD", "NON_CHD"],
    },
    analysis: {
      requestedBy: uid(8),
      inputSnapshotId: uid(4),
      requestedAt: at,
      completedAt: at,
      durationMs: 1,
    },
  };
  for (const change of [
    {},
    { prediction: "NON_CHD", selectedThreshold: undefined },
    { prediction: "NON_CHD", analysisId: uid(9) },
  ]) {
    server.use(
      http.get(post + "/" + done.id, () => HttpResponse.json(done)),
      http.get(post + "/" + done.id + "/result", () =>
        HttpResponse.json({ ...result, ...change }),
      ),
    );
    await expect(completedResult(done.id, caseId)).rejects.toThrow(
      "stored research result",
    );
  }
});
it("keeps an ambiguous response unresolved when multiple attempts appear", async () => {
  let reads = 0;
  server.use(
    readiness(),
    http.get(list, () =>
      HttpResponse.json(
        reads++ ? [failed, { ...attempt, id: uid(9), version: 2 }] : [],
      ),
    ),
    http.post(post, () => HttpResponse.error()),
  );
  await expect(start()).rejects.toBeInstanceOf(UnconfirmedSubmission);
});
it("refuses a ready review without a version", async () => {
  server.use(http.get(check, () => HttpResponse.json(review)));
  await expect(analysesApi.getReadiness(caseId)).rejects.toThrow(
    "reviewed inputs",
  );
});
it("never sends a retry after the account was cancelled", async () => {
  const send = vi.fn(() => HttpResponse.json(attempt, { status: 202 }));
  server.use(
    history([failed]),
    http.post(post + "/" + failed.id + "/retry", send),
  );
  await expect(
    analysesApi.retryAnalysis(
      { analysisId: failed.id },
      failed,
      AbortSignal.abort(),
    ),
  ).rejects.toThrow();
  expect(send).not.toHaveBeenCalled();
});
beforeAll(() => {
  vi.stubGlobal("document", { cookie: "chd_doctor_csrf=test-only" });
  server.listen({ onUnhandledRequest: "error" });
});
afterEach(() => server.resetHandlers());
afterAll(() => {
  server.close();
  vi.unstubAllGlobals();
});
const list = api + "/cases/" + caseId + "/analyses",
  check = api + "/cases/" + caseId + "/analysis-readiness",
  post = api + "/analyses";
const start = () => analysesApi.startAnalysis(input, review);
const readiness = (version = review.reviewVersion) =>
  http.get(check, () =>
    HttpResponse.json(review, { headers: { "X-Analysis-Review": version! } }),
  );
const history = (rows: Analysis[] = []) =>
  http.get(list, () => HttpResponse.json(rows));
it("reads the readiness header, real counts and ordered observations", async () => {
  server.use(readiness());
  expect(await analysesApi.getReadiness(caseId)).toEqual(review);
});
it.each([
  ["approval", {}],
  [
    "negative eligibility",
    { eligibility: { ...eligibility, singletonPregnancyConfirmed: false } },
  ],
  [
    "missing eligibility",
    {
      eligibility: { ...eligibility, prenatalFetalCardiacExamConfirmed: null },
    },
  ],
  [
    "missing images",
    { images: { ...review.images, acceptedImages: 0, images: [] } },
  ],
  [
    "failed validation",
    {
      images: {
        ...review.images,
        acceptedImages: 0,
        images: [
          { ...review.images.images[0], technicalValidationStatus: "FAILED" },
        ],
      },
    },
  ],
])("honors server blockers for %s", async (reason, change) => {
  const blocked = { ...review, ...change, ready: false, blockers: [reason] };
  server.use(http.get(check, () => HttpResponse.json(blocked)));
  expect((await analysesApi.getReadiness(caseId)).ready).toBe(false);
  expect(
    analysisReadinessSchema.safeParse({ ...blocked, ready: true }).success,
  ).toBe(false);
});
it.each([
  "acknowledgementAccepted",
  "singletonPregnancyConfirmed",
  "prenatalFetalCardiacExamConfirmed",
])("requires %s", (key) => {
  expect(
    startAnalysisInputSchema.safeParse({ ...input, [key]: false }).success,
  ).toBe(false);
});
it("rejects a new ready version before posting", async () => {
  const send = vi.fn(() => HttpResponse.json(attempt, { status: 202 }));
  server.use(history(), readiness("c".repeat(64)), http.post(post, send));
  await expect(start()).rejects.toMatchObject({ status: 409 });
  expect(send).not.toHaveBeenCalled();
});
it("posts only the four acknowledged fields with CSRF and review precondition, then accepts QUEUED", async () => {
  let sent: unknown;
  server.use(
    history(),
    readiness(),
    http.post(post, async ({ request }) => {
      sent = [
        await request.json(),
        request.headers.get("X-Analysis-Review"),
        request.headers.has("X-CSRF-Token"),
      ];
      return HttpResponse.json(attempt, { status: 202 });
    }),
  );
  expect(await start()).toEqual(attempt);
  expect(sent).toEqual([input, review.reviewVersion, true]);
});
it("refuses a second active analysis", async () => {
  server.use(history([attempt]));
  await expect(start()).rejects.toMatchObject({ status: 409 });
});
it.each([true, false])(
  "reconciles lost response once, retry %s",
  async (retry) => {
    const next = { ...attempt, id: uid(7), version: retry ? 2 : 1 };
    const prior = retry ? [failed] : [];
    const send = vi.fn(() => HttpResponse.error());
    let reads = 0;
    server.use(
      readiness(),
      http.get(list, () =>
        HttpResponse.json(reads++ ? [next, ...prior] : prior),
      ),
      http.post(retry ? post + "/" + failed.id + "/retry" : post, send),
    );
    const result = await (retry
      ? analysesApi.retryAnalysis({ analysisId: failed.id }, failed)
      : start());
    expect(result.id).toBe(next.id);
    expect(send).toHaveBeenCalledOnce();
    expect(reads).toBe(2);
  },
);
it.each([200, 500, 503])(
  "does not treat HTTP %s as accepted or replay it",
  async (status) => {
    const send = vi.fn(() => HttpResponse.json(attempt, { status }));
    server.use(history(), readiness(), http.post(post, send));
    await expect(start()).rejects.toBeInstanceOf(UnconfirmedSubmission);
    expect(send).toHaveBeenCalledOnce();
  },
);
it.each([400, 401, 403, 404, 409, 422, 429])(
  "does not replay rejection %s",
  async (status) => {
    const send = vi.fn(() =>
      HttpResponse.json({ detail: "internal" }, { status }),
    );
    server.use(history(), readiness(), http.post(post, send));
    await expect(start()).rejects.toMatchObject({ status });
    expect(send).toHaveBeenCalledOnce();
  },
);
it("checks current retry eligibility and snapshot identity", async () => {
  for (const latest of [
    { ...failed, canRetry: false },
    { ...failed, inputSnapshot: { ...failed.inputSnapshot!, id: uid(9) } },
  ]) {
    server.use(history([latest]));
    await expect(
      analysesApi.retryAnalysis({ analysisId: failed.id }, failed),
    ).rejects.toMatchObject({ status: 409 });
  }
});
it("preserves zero and missing positions in the immutable snapshot", () => {
  expect(analysisSchema.parse(done).inputSnapshot).toEqual(done.inputSnapshot);
});
it.each([
  { status: "PROCESSING" },
  { progress: undefined },
  { id: caseId },
  { inputSnapshot: {} },
])("rejects malformed or unrelated status %o", async (change) => {
  server.use(
    http.get(post + "/" + attempt.id + "/status", () =>
      HttpResponse.json({ ...attempt, ...change }),
    ),
  );
  await expect(analysesApi.getStatus(attempt.id)).rejects.toThrow();
});
it("rejects cross-case history", async () => {
  server.use(history([{ ...attempt, caseId: uid(9) }]));
  await expect(analysesApi.listByCase(caseId)).rejects.toThrow();
});
it.each([failed, attempt, { ...done, caseId: uid(9) }])(
  "withholds the result for an incompatible attempt",
  async (row) => {
    server.use(http.get(post + "/" + row.id, () => HttpResponse.json(row)));
    await expect(completedResult(row.id, caseId)).rejects.toThrow(
      "No matching",
    );
  },
);
it("rejects a result from another snapshot", async () => {
  server.use(
    http.get(post + "/" + done.id, () => HttpResponse.json(done)),
    http.get(post + "/" + done.id + "/result", () =>
      HttpResponse.json({
        id: uid(8),
        caseId,
        caseReference: done.caseReference,
        analysisId: done.id,
        prediction: "NON_CHD",
        predictionScore: 0.1,
        selectedThreshold: 0.4,
        evaluatedBranch: "fold2",
        clinicalUse: "RESEARCH_ONLY_NOT_VALIDATED_FOR_DIAGNOSIS",
        disclaimer: "Research",
        reportAvailable: false,
        model: {
          name: "Test",
          version: "1",
          preprocessingVersion: "test",
          supportedClasses: ["CHD", "NON_CHD"],
        },
        analysis: {
          requestedBy: uid(8),
          inputSnapshotId: uid(9),
          requestedAt: at,
          completedAt: at,
          durationMs: 1,
        },
      }),
    ),
  );
  await expect(completedResult(done.id, caseId)).rejects.toThrow("No matching");
});
