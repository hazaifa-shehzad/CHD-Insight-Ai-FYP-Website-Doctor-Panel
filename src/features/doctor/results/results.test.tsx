// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { doctorSession } from "@/auth/doctor-session";
import { analysesApi } from "@/features/analyses/api/analyses.api";
import type { Analysis } from "@/features/analyses/types/analysis.types";
import { CaseRecordNavigation } from "@/features/cases/components/case-record-navigation";
import { PredictionDistributionChart } from "@/features/doctor/dashboard/components/prediction-distribution-chart";
import { formatCaseScore } from "@/features/doctor/dashboard/utils/dashboard.utils";
import { createHistoryTableColumns } from "@/features/doctor/history/components/history-table-columns";
import type { CaseHistoryItem } from "@/features/doctor/history/types/history.types";
import { ultrasoundImagesApi } from "@/features/ultrasound-images/api/ultrasound-images.api";
import type { UltrasoundImageRecord } from "@/features/ultrasound-images/types/ultrasound-image.types";
import { ApiError } from "@/lib/api-error";
import { resultSchema, resultsApi } from "./api/results.api";
import { CaseResultScreen } from "./components/case-result-screen";
import { ResultScreen } from "./components/result-screen";
import type { AnalysisResult } from "./types/result.types";
import { formatModelScore } from "./utils/result.utils";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/doctor/cases/x/result",
  useSearchParams: () => new URLSearchParams(),
}));

const uid = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const caseId = uid(1);
const at = "2026-01-01T00:00:00Z";
const attempt = (n: number, more: Partial<Analysis> = {}): Analysis => ({
  id: uid(100 + n),
  caseId,
  caseReference: "CHD-TEST",
  createdAt: at,
  updatedAt: at,
  completedAt: at,
  version: n,
  status: "COMPLETED",
  progress: 100,
  currentStep: "Done",
  message: "Done",
  canRetry: false,
  inputSnapshot: {
    id: uid(200 + n),
    capturedAt: at,
    clinicalValues: { ageYears: [20 + n], pregnancies: 0 },
    ultrasoundImageIds: [uid(301), uid(302)],
    clinicalPreprocessingVersion: "prep-1",
  },
  ...more,
});
const resultOf = (
  row: Analysis,
  more: Partial<AnalysisResult> = {},
): AnalysisResult => ({
  id: uid(400),
  analysisId: row.id,
  caseId,
  caseReference: row.caseReference,
  prediction: "CHD",
  predictionScore: 0.7312,
  selectedThreshold: 0.5,
  evaluatedBranch: "fold2",
  clinicalUse: "RESEARCH_ONLY_NOT_VALIDATED_FOR_DIAGNOSIS",
  disclaimer: "Saved limits of this release.",
  model: {
    name: "Synthetic model",
    version: "test-1",
    preprocessingVersion: "prep-1",
    supportedClasses: ["CHD", "NON_CHD"],
  },
  analysis: {
    requestedAt: at,
    completedAt: at,
    durationMs: 12_000,
    requestedBy: uid(9),
    inputSnapshotId: row.inputSnapshot!.id,
  },
  reportAvailable: false,
  ...more,
});
const NEGATIVE = { prediction: "NON_CHD", predictionScore: 0.2 } as const;

let client: QueryClient;
let attempts: Analysis[];
let results: Record<string, AnalysisResult>;
const ui = (children: ReactNode) => (
  <QueryClientProvider client={client}>{children}</QueryClientProvider>
);
const heading = () =>
  screen.findByRole("heading", { level: 2, name: /^(CHD|Non-CHD)$/ });
const noClass = () =>
  expect(screen.queryByRole("heading", { name: /^(CHD|Non-CHD)$/ })).toBeNull();
const http = (status: number) => new ApiError("http", "x", status);

beforeEach(() => {
  client = new QueryClient();
  attempts = [attempt(1)];
  results = { [attempt(1).id]: resultOf(attempt(1)) };
  vi.spyOn(analysesApi, "listByCase").mockImplementation(async () => attempts);
  vi.spyOn(analysesApi, "getAnalysis").mockImplementation(async (id) => {
    const row = attempts.find((item) => item.id === id);
    if (!row) throw http(404);
    return row;
  });
  vi.spyOn(resultsApi, "getResult").mockImplementation(
    async (id) => results[id],
  );
  vi.spyOn(ultrasoundImagesApi, "list").mockResolvedValue([]);
});
afterEach(() => {
  cleanup();
  client.clear();
  vi.restoreAllMocks();
});

describe("the saved answer", () => {
  it.each([
    ["CHD", {}, "0.7312"],
    ["Non-CHD", NEGATIVE, "0.2000"],
    [
      "Non-CHD",
      { prediction: "NON_CHD", predictionScore: 0 } as const,
      "0.0000",
    ],
    ["CHD", { predictionScore: 0.5 }, "0.5000"],
    ["CHD", { predictionScore: 1 }, "1.0000"],
  ])(
    "shows %s with its own score and threshold",
    async (label, change, score) => {
      results[attempts[0].id] = resultOf(attempts[0], change);
      render(ui(<ResultScreen analysisId={attempts[0].id} />));
      expect((await heading()).textContent).toBe(label);
      expect(
        screen.getByText("Model output score").nextElementSibling?.textContent,
      ).toBe(score);
      expect(
        screen.getByText("Decision threshold").nextElementSibling?.textContent,
      ).toBe("0.5");
      expect(
        screen.getByText("Ultrasound images used").nextElementSibling
          ?.textContent,
      ).toBe("2");
      expect(screen.getByText("Saved limits of this release.")).toBeTruthy();
      expect(document.body.textContent).not.toMatch(/\d%|explainability/i);
    },
  );

  it("never rounds a score onto the threshold or the ends of the scale", () => {
    expect(formatModelScore(0.93499999, 0.935)).toBe("0.93499999");
    expect(formatModelScore(0.935, 0.935)).toBe("0.9350");
    expect(formatModelScore(0.00001)).toBe("0.00001");
    expect(formatModelScore(0.99999)).toBe("0.99999");
    expect(formatModelScore(0)).toBe("0.0000");
  });

  it.each([
    { prediction: undefined },
    { prediction: "Non_CHD" },
    { prediction: "non-chd" },
    { predictionScore: null },
    { predictionScore: 1.01 },
    { predictionScore: "0.7" },
    { selectedThreshold: undefined },
    { disclaimer: " " },
    { clinicalUse: "DIAGNOSTIC" },
    { model: undefined },
  ])("does not accept %j", (change) => {
    expect(
      resultSchema.safeParse({ ...resultOf(attempt(1)), ...change }).success,
    ).toBe(false);
  });
});

describe("when there is no result to show", () => {
  it.each([
    ["QUEUED", "The analysis is still running"],
    ["IMAGE_ANALYSIS", "The analysis is still running"],
    ["FAILED", "The analysis did not finish"],
    ["CANCELLED", "This analysis has no result"],
  ] as const)(
    "explains a %s attempt and links to it",
    async (status, title) => {
      attempts = [attempt(1, { status })];
      render(ui(<ResultScreen analysisId={attempts[0].id} />));
      await screen.findByText(title);
      expect(screen.getByRole("link").getAttribute("href")).toBe(
        `/doctor/analyses/${attempts[0].id}/processing`,
      );
      expect(resultsApi.getResult).not.toHaveBeenCalled();
      noClass();
    },
  );

  it.each([
    [http(404), "Result not found"],
    [http(403), "Result not found"],
    [http(503), "The result could not be loaded"],
    [new ApiError("network", "x"), "The result could not be loaded"],
    [new ApiError("invalid", "x"), "The result could not be verified"],
    [new TypeError("secret detail"), "The result could not be verified"],
  ])("explains %s without server details", async (error, title) => {
    vi.mocked(analysesApi.getAnalysis).mockRejectedValue(error);
    render(ui(<ResultScreen analysisId={uid(101)} />));
    await screen.findByText(title);
    expect(document.body.textContent).not.toContain("secret");
    noClass();
  });

  it("loads the result after a successful retry", async () => {
    vi.mocked(resultsApi.getResult).mockRejectedValueOnce(http(503));
    render(ui(<ResultScreen analysisId={attempts[0].id} />));
    fireEvent.click(await screen.findByRole("button", { name: "Try again" }));
    expect((await heading()).textContent).toBe("CHD");
  });

  it("refuses an analysis of another case", async () => {
    render(ui(<ResultScreen analysisId={attempts[0].id} caseId={uid(2)} />));
    await screen.findByText("The result could not be verified");
    expect(resultsApi.getResult).not.toHaveBeenCalled();
  });
});

describe("several analyses", () => {
  beforeEach(() => {
    attempts = [attempt(2), attempt(1)];
    results = {
      [uid(101)]: resultOf(attempt(1)),
      [uid(102)]: resultOf(attempt(2), NEGATIVE),
    };
  });

  it("opens the requested one and never shows the other while it loads", async () => {
    const view = render(ui(<ResultScreen analysisId={uid(101)} />));
    expect((await heading()).textContent).toBe("CHD");
    let finish!: (value: AnalysisResult) => void;
    vi.mocked(resultsApi.getResult).mockReturnValueOnce(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    view.rerender(ui(<ResultScreen analysisId={uid(102)} />));
    await waitFor(() =>
      expect(resultsApi.getResult).toHaveBeenLastCalledWith(
        uid(102),
        expect.anything(),
      ),
    );
    noClass();
    finish(results[uid(102)]);
    expect((await heading()).textContent).toBe("Non-CHD");
  });

  it("rejects an answer that belongs to the other analysis", async () => {
    vi.mocked(resultsApi.getResult).mockResolvedValue(results[uid(102)]);
    render(ui(<ResultScreen analysisId={uid(101)} />));
    await screen.findByText("The result could not be verified");
    noClass();
  });

  it("does not present an older result as the outcome of a newer failure", async () => {
    attempts = [attempt(2, { status: "FAILED" }), attempt(1)];
    render(ui(<CaseResultScreen caseId={caseId} />));
    await screen.findByText("The analysis did not finish");
    expect(
      screen
        .getByRole("link", { name: "View the earlier result (attempt 1)" })
        .getAttribute("href"),
    ).toBe(`/doctor/analyses/${uid(101)}/results`);
    noClass();
  });

  it("waits for the current list instead of an older copy", async () => {
    client.setQueryData(["analyses", "case", caseId], [attempt(1)]);
    render(ui(<CaseResultScreen caseId={caseId} />));
    noClass();
    expect((await heading()).textContent).toBe("Non-CHD");
    expect(resultsApi.getResult).not.toHaveBeenCalledWith(
      uid(101),
      expect.anything(),
    );
  });

  it("says when a case was never analysed", async () => {
    attempts = [];
    render(ui(<CaseResultScreen caseId={caseId} />));
    await screen.findByText("No result yet");
  });
});

describe("the data that was used", () => {
  it("shows the saved values, and names an image that is gone", async () => {
    vi.mocked(ultrasoundImagesApi.list).mockResolvedValue([
      {
        id: uid(301),
        caseId,
        cardiacView: "FOUR_CHAMBER",
        sizeBytes: 1,
        mimeType: "image/png",
      } as UltrasoundImageRecord,
      {
        id: uid(999),
        caseId,
        cardiacView: "FOUR_CHAMBER",
        sizeBytes: 1,
        mimeType: "image/png",
      } as UltrasoundImageRecord,
    ]);
    const download = vi
      .spyOn(ultrasoundImagesApi, "download")
      .mockRejectedValue(http(503));
    render(ui(<ResultScreen analysisId={attempts[0].id} />));
    await heading();
    expect(ultrasoundImagesApi.list).not.toHaveBeenCalled();
    const details = screen
      .getByText("Data used for this result")
      .closest("details")!;
    details.open = true;
    fireEvent(details, new Event("toggle"));
    expect(await screen.findByText("Image 1: Four-chamber view")).toBeTruthy();
    expect(screen.getByText("No longer available to view")).toBeTruthy();
    expect(
      screen.getByText("Maternal age").nextElementSibling?.textContent,
    ).toBe("21");
    expect(download.mock.calls.map(([image]) => image.id)).toEqual([uid(301)]);
  });
});

it("drops the result at sign-out and stores nothing in the browser", async () => {
  const view = render(ui(<ResultScreen analysisId={attempts[0].id} />));
  await heading();
  view.unmount();
  doctorSession(client).passwordChanged();
  await waitFor(() =>
    expect(
      client.getQueryCache().findAll({ queryKey: ["analysis-results"] }),
    ).toEqual([]),
  );
  expect(localStorage.length + sessionStorage.length).toBe(0);
});

describe("links and lists", () => {
  const row = (more: Partial<CaseHistoryItem>) =>
    ({
      id: caseId,
      caseReference: "CHD-TEST",
      status: "completed",
      predictionResult: "non_chd",
      analysisId: uid(101),
      modelVersion: "test-1",
      ...more,
    }) as CaseHistoryItem;
  const cell = (id: string, item: CaseHistoryItem) => {
    const column = createHistoryTableColumns({
      sortBy: "updatedAt",
      sortDirection: "desc",
      onSort: vi.fn(),
    }).find((candidate) => candidate.id === id)!;
    return (column.cell as (context: unknown) => ReactNode)({
      row: { original: item },
    });
  };

  it.each([
    [{}, "Non-CHD", `/doctor/analyses/${uid(101)}/results`],
    [
      { predictionResult: "chd", status: "archived" },
      "CHD",
      `/doctor/analyses/${uid(101)}/results`,
    ],
    [
      { predictionResult: "analysis_failed", status: "failed" },
      "Analysis failed",
      `/doctor/analyses/${uid(101)}/processing`,
    ],
  ] as const)(
    "history opens the exact analysis for %j",
    (change, label, href) => {
      render(
        <>
          {cell("result", row(change))}
          {cell("actions", row(change))}
        </>,
      );
      expect(screen.getByText(label)).toBeTruthy();
      expect(screen.getAllByRole("link")[0].getAttribute("href")).toBe(href);
    },
  );

  it("shows the dashboard score as the model's number", () => {
    expect(formatCaseScore({ predictionScore: 0 })).toBe("0.0000");
    expect(formatCaseScore({ predictionScore: 0.7312 })).toBe("0.7312");
    expect(formatCaseScore({ predictionScore: null })).toBe("No result");
  });

  it("names both classes correctly in the dashboard chart", () => {
    render(
      <PredictionDistributionChart
        data={[
          { key: "CHD", value: 1 },
          { key: "Non_CHD", value: 3 },
        ]}
      />,
    );
    const [chd, non] = screen.getAllByRole("listitem");
    expect(chd.textContent).toBe("CHD125.0%");
    expect(non.textContent).toBe("Non-CHD375.0%");
    const dot = (item: HTMLElement) =>
      item.querySelector<HTMLElement>("[style]")!.style.background;
    expect(dot(chd)).not.toBe(dot(non));
  });

  it("offers no explainability section", () => {
    render(<CaseRecordNavigation caseId={caseId} />);
    expect(screen.queryByText(/explainab/i)).toBeNull();
    expect(screen.getByRole("link", { name: "Results" })).toBeTruthy();
  });
});
