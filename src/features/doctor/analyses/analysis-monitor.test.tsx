// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { doctorSession } from "@/auth/doctor-session";
import { ApiError } from "@/lib/api-error";
import { AnalysisReadinessCard } from "./components/analysis-readiness-card";
import { AnalysisStatusCard } from "./components/analysis-status-card";
import { analysesApi } from "./api/analyses.api";
import { pollingDelay, useAnalysisStatus } from "./hooks/use-analysis-status";
import {
  useAnalysisSubmission,
  refreshAnalysis,
} from "./hooks/use-start-analysis";
import { ANALYSIS_QUERY_KEYS as keys } from "./constants/analysis.constants";
import { getAnalysisResultHref } from "./utils/analysis-status.utils";
const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  usePathname: () => "/doctor/cases",
  useSearchParams: () => new URLSearchParams(),
}));
import type { Analysis, AnalysisReadiness } from "./types/analysis.types";
const uid = (n: number) =>
  "00000000-0000-4000-8000-" + String(n).padStart(12, "0");
const caseId = uid(1),
  at = "2026-01-01T05:00:00+05:00";
const eligibility = {
  singletonPregnancyConfirmed: true,
  prenatalFetalCardiacExamConfirmed: true,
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

let client = new QueryClient();
const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={client}>{children}</QueryClientProvider>
);
afterEach(() => {
  cleanup();
  client.clear();
  client = new QueryClient();
  vi.restoreAllMocks();
  push.mockClear();
});
it.each(["QUEUED", "VALIDATING", "IMAGE_ANALYSIS"] as const)(
  "polls %s",
  (status) => {
    expect(pollingDelay({ ...attempt, status }, null)).toBeGreaterThan(0);
  },
);
it.each([done, failed, { ...attempt, status: "CANCELLED" as const }])(
  "stops at $status",
  (row) => {
    expect(pollingDelay(row, null)).toBe(false);
  },
);
it.each([401, 403, 404, 422])("stops when the server returns %s", (status) => {
  expect(pollingDelay(attempt, new ApiError("http", "Error", status))).toBe(
    false,
  );
});
it("backs off during unavailability and respects Retry-After", () => {
  expect(pollingDelay(attempt, new ApiError("http", "", 503))).toBeGreaterThan(
    3000,
  );
  expect(
    pollingDelay(undefined, new ApiError("http", "", 429, undefined, 40)),
  ).toBe(40000);
});
it("shows the server checkpoint without a fabricated stage or progress floor", () => {
  render(
    <AnalysisStatusCard
      analysis={{
        ...attempt,
        status: "IMAGE_ANALYSIS",
        progress: 20,
        currentStep: "Multimodal inference",
      }}
    />,
  );
  expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe(
    "20",
  );
  expect(screen.queryByText(/explanation/i)).toBeNull();
});
it("requires three explicit checks and resets them for a new review", () => {
  const card = (key: string) => (
    <AnalysisReadinessCard key={key} readiness={review} onStart={vi.fn()} />
  );
  const page = render(card("first"), { wrapper });
  const run = () =>
    screen.getByRole<HTMLButtonElement>("button", { name: "Run AI analysis" });
  for (const check of screen.getAllByRole("checkbox")) {
    expect(run().disabled).toBe(true);
    fireEvent.click(check);
  }
  expect(run().disabled).toBe(false);
  page.rerender(card("next"));
  expect(run().disabled).toBe(true);
});
it("locks synchronous duplicate submissions and routes to the actual attempt", async () => {
  const post = vi.fn(async () => attempt);
  const { result } = renderHook(() => useAnalysisSubmission(caseId, post), {
    wrapper,
  });
  await act(async () => {
    await Promise.all([result.current.submit({}), result.current.submit({})]);
  });
  expect(post).toHaveBeenCalledOnce();
  expect(push).toHaveBeenCalledWith(
    "/doctor/analyses/" + attempt.id + "/processing",
  );
  expect(getAnalysisResultHref(attempt.id)).toBe(
    "/doctor/analyses/" + attempt.id + "/results",
  );
});
it("resumes the same id after remount and retains a newer terminal state", async () => {
  const get = vi
    .spyOn(analysesApi, "getStatus")
    .mockResolvedValueOnce(attempt)
    .mockResolvedValueOnce(done)
    .mockResolvedValueOnce(attempt);
  const monitor = () =>
    renderHook(() => useAnalysisStatus(attempt.id), { wrapper });
  const first = monitor();
  await waitFor(() => expect(first.result.current.data).toEqual(attempt));
  first.unmount();
  const second = monitor();
  await waitFor(() => expect(second.result.current.data).toEqual(done));
  await act(async () => {
    await second.result.current.refetch();
  });
  expect(second.result.current.data).toEqual(done);
  expect(get).toHaveBeenCalledTimes(3);
});
it("aborts the previous account and discards a pending status during logout", async () => {
  let finish!: (a: Analysis) => void;
  const get = vi.spyOn(analysesApi, "getStatus").mockImplementation(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  const session = doctorSession(client),
    scope = session.accountSignal;
  const monitor = renderHook(() => useAnalysisStatus(attempt.id), { wrapper });
  await waitFor(() => expect(get).toHaveBeenCalledOnce());
  act(() => session.passwordChanged());
  monitor.unmount();
  await act(async () => {
    finish(done);
  });
  expect(scope.aborted).toBe(true);
  expect(session.accountSignal).not.toBe(scope);
  expect(client.getQueryData(keys.detail(attempt.id))).toBeUndefined();
});
it("ignores in-flight writes on an account switch", async () => {
  const session = doctorSession(client);
  const { result } = renderHook(
    () =>
      useAnalysisSubmission(caseId, async () => {
        session.passwordChanged();
        return attempt;
      }),
    { wrapper },
  );
  await act(async () => {
    await result.current.submit({});
  });
  expect(push).not.toHaveBeenCalled();
  expect(client.getQueryData(keys.detail(attempt.id))).toBeUndefined();
});
it("invalidates the correct case only", () => {
  client.setQueryData(keys.byCase(caseId), [attempt]);
  client.setQueryData(keys.byCase(uid(9)), []);
  refreshAnalysis(client, caseId, done);
  expect(client.getQueryState(keys.byCase(caseId))?.isInvalidated).toBe(true);
  expect(client.getQueryState(keys.byCase(uid(9)))?.isInvalidated).toBe(false);
});
