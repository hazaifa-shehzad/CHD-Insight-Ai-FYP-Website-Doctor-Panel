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
import { apiClient } from "@/lib/api-client";
import { ApiError } from "@/lib/api-error";
import { reportsApi } from "./api/reports.api";
import { AnalysisReportAction } from "./components/analysis-report-action";
import { DownloadReportButton } from "./components/download-report-button";
import { ReportDetailsScreen } from "./components/report-details-screen";
import { ReportsScreen } from "./components/reports-screen";
import { DEFAULT_REPORT_FILTERS } from "./constants/report.constants";
import type { Report } from "./types/report.types";
import { triggerReportDownload } from "./utils/report-download.utils";
import { readReportFilters, writeReportFilters } from "./utils/report.utils";

const push = vi.fn();
vi.mock("next/navigation", async () => {
  const { useSyncExternalStore } = await import("react");
  const listen = (changed: () => void) => {
    const timer = setInterval(changed, 10);
    return () => clearInterval(timer);
  };
  return {
    useRouter: () => ({ push }),
    useSearchParams: () =>
      new URLSearchParams(
        useSyncExternalStore(listen, () => window.location.search),
      ),
  };
});
vi.mock("./utils/report-download.utils", () => ({
  triggerReportDownload: vi.fn(),
}));
const toast = vi.hoisted(() => ({
  success: vi.fn(),
  error: vi.fn(),
  dismiss: vi.fn(),
}));
vi.mock("sonner", () => ({ toast }));

const uid = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const at = "2026-01-01T00:00:00+00:00";
const analysisId = uid(3);

function report(version = 1, more: object = {}): Report {
  return {
    id: uid(10 + version),
    reportId: uid(10 + version),
    caseId: uid(2),
    caseReference: "CHD-TEST",
    caseStatus: "completed",
    analysisId,
    analysisVersion: 1,
    status: "GENERATED",
    result: "CHD",
    modelVersion: "test-1",
    reportVersion: version,
    generatedAt: at,
    caseSummary: {
      caseId: uid(2),
      caseReference: "CHD-TEST",
      analysisId,
      analysisVersion: 1,
      analysisCompletedAt: at,
      studyDate: "2026-01-01",
      referringClinician: "Dr <b>Test</b>",
      facility: "Test",
      authorizedDoctor: "Dr Owner",
    },
    clinicalSummary: {
      snapshotId: uid(5),
      values: { ageYears: [29], tobaccoUse: 0 },
      imageIds: [uid(6), uid(7)],
    },
    predictionSummary: {
      label: "CHD",
      predictionScore: 0.9412,
      selectedThreshold: 0.935,
      recommendedAction: "Research review only.",
    },
    explainabilitySummary: { narrative: null },
    modelInformation: {
      modelName: "Synthetic model",
      modelVersion: "test-1",
      clinicalPreprocessingVersion: "prep-1",
      imagePreprocessingVersion: null,
      reportVersion: version,
      generatedAt: at,
    },
    disclaimer: "Saved limits.",
    ...more,
  } as Report;
}
const page = (items: object[], more: object = {}) => ({
  items,
  total: items.length,
  page: 1,
  pageSize: 10,
  totalPages: items.length ? 1 : 0,
  modelVersions: ["test-1"],
  ...more,
});
const prediction = (
  label: string,
  predictionScore: number,
  result = label === "CHD" ? "CHD" : "NON_CHD",
) =>
  report(1, {
    result,
    predictionSummary: {
      ...report().predictionSummary,
      label,
      predictionScore,
    },
  });

const get = vi.spyOn(apiClient, "get");
const post = vi.spyOn(apiClient, "post");
const reply = (data: unknown, status = 200) => ({ data, status }) as never;
const http = (status: number) => new ApiError("http", "Refused.", status);
const network = () => new ApiError("network", "Unable to reach the server.");
const pdf = (content = "%PDF-1.4\nbody\n%%EOF\n", type = "application/pdf") =>
  new Blob([content], { type });

let client: QueryClient;
const show = (ui: ReactNode) =>
  render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);

beforeEach(() => {
  client = new QueryClient();
  get.mockReset();
  post.mockReset();
  vi.mocked(triggerReportDownload).mockReset();
  push.mockReset();
  toast.success.mockReset();
  toast.error.mockReset();
  window.history.replaceState(null, "", "/doctor/reports");
});
afterEach(() => {
  cleanup();
  client.clear();
});

describe("report replies", () => {
  it.each([
    [201, false],
    [200, true],
  ])("accepts %i for this analysis", async (status, reused) => {
    post.mockResolvedValue(reply(report(), status));
    expect(await reportsApi.generate({ analysisId })).toMatchObject({
      reused,
      report: { analysisId },
    });
    expect(post.mock.calls[0]!.slice(0, 2)).toEqual([
      "/reports",
      { analysisId },
    ]);
  });

  it("refuses a report of another analysis, and other statuses", async () => {
    post.mockResolvedValueOnce(
      reply(
        report(1, {
          analysisId: uid(99),
          caseSummary: { ...report().caseSummary, analysisId: uid(99) },
        }),
        201,
      ),
    );
    await expect(reportsApi.generate({ analysisId })).rejects.toThrow();
    post.mockResolvedValueOnce(reply(report(), 202));
    await expect(reportsApi.generate({ analysisId })).rejects.toThrow();
  });

  it.each([
    ["CHD", 1],
    ["CHD", 0.935],
    ["Non-CHD", 0],
    ["Non-CHD", 0.93499999],
  ])("reads %s with score %d", async (label, score) => {
    get.mockResolvedValue(reply(prediction(label, score)));
    const { predictionSummary } = await reportsApi.getById(uid(11));
    expect(predictionSummary).toMatchObject({ label, predictionScore: score });
  });

  it.each([
    ["no prediction", { predictionSummary: undefined }],
    ["no score", prediction("CHD", undefined as never)],
    ["a score as text", prediction("CHD", "0.99" as never)],
    ["a class that contradicts the score", prediction("Non-CHD", 0.99)],
    ["two different classes", prediction("CHD", 0.99, "NON_CHD")],
    ["another report", { id: uid(50), reportId: uid(50) }],
    [
      "another case",
      { caseSummary: { ...report().caseSummary, caseId: uid(9) } },
    ],
    ["a demonstration", { isDemonstration: true }],
    ["an unfinished report", { status: "FAILED" }],
  ])("refuses a report with %s", async (_, change) => {
    get.mockResolvedValue(reply({ ...report(), ...change }));
    await expect(reportsApi.getById(uid(11))).rejects.toThrow();
  });

  it("finds the newest version, and refuses rows of another analysis", async () => {
    get.mockResolvedValueOnce(reply(page([report(1), report(3), report(2)])));
    expect((await reportsApi.findLatest(analysisId))?.reportVersion).toBe(3);
    expect(get.mock.calls[0]![1]).toMatchObject({
      params: { analysisId, status: "GENERATED" },
    });
    get.mockResolvedValueOnce(reply(page([report(1, { analysisId: uid(8) })])));
    await expect(reportsApi.findLatest(analysisId)).rejects.toThrow();
  });
});

describe("PDF download", () => {
  it("returns the file under a name without patient details", async () => {
    get.mockResolvedValue(reply(pdf()));
    const file = await reportsApi.download(uid(11));
    expect(file.filename).toBe(`CHD-report-${uid(11)}.pdf`);
    expect(get.mock.calls[0]![0]).toBe(`/reports/${uid(11)}/download`);
  });

  it.each([
    ["JSON", pdf("{}", "application/json")],
    ["a web page", pdf("<html></html>", "text/html")],
    ["a web page labelled as PDF", pdf("<html></html>")],
    ["an empty file", pdf("")],
    ["a cut-off file", pdf("%PDF-1.4\nbody")],
  ])("refuses %s", async (_, blob) => {
    get.mockResolvedValue(reply(blob));
    await expect(reportsApi.download(uid(11))).rejects.toThrow("verified");
  });

  it("does not build a path from an unsafe id", async () => {
    await expect(reportsApi.download("../cases")).rejects.toThrow();
    expect(get).not.toHaveBeenCalled();
  });

  it("sends one request for two clicks and reports success after the file", async () => {
    let finish!: (value: never) => void;
    get.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    show(<DownloadReportButton reportId={uid(11)} />);
    const button = screen.getByRole("button");
    fireEvent.click(button);
    fireEvent.click(button);
    await waitFor(() => expect(get).toHaveBeenCalledTimes(1));
    expect(toast.success).not.toHaveBeenCalled();
    finish(reply(pdf()));
    await waitFor(() => expect(toast.success).toHaveBeenCalledOnce());
    expect(triggerReportDownload).toHaveBeenCalledOnce();
  });

  it.each([
    [http(503), /stored PDF is unavailable/],
    [http(404), /does not exist/],
    [http(401), /Refused/],
    [network(), /Unable to reach/],
  ])("shows the failure and saves nothing", async (error, message) => {
    get.mockRejectedValue(error);
    show(<DownloadReportButton reportId={uid(11)} />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(toast.error).toHaveBeenCalledOnce());
    expect(toast.error.mock.calls[0]![1].description).toMatch(message);
    expect(triggerReportDownload).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("drops a file that arrives after the account was signed out", async () => {
    vi.spyOn(doctorSession(client), "accountSignal", "get").mockReturnValue(
      AbortSignal.abort(),
    );
    get.mockResolvedValue(reply(pdf()));
    show(<DownloadReportButton reportId={uid(11)} />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(get).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(triggerReportDownload).not.toHaveBeenCalled();
  });
});

describe("report action on a result", () => {
  const action = () => show(<AnalysisReportAction analysisId={analysisId} />);
  const generate = () => screen.findByRole("button", { name: /^Generate/ });

  it("opens the newest report of this analysis, not the list", async () => {
    get.mockResolvedValue(reply(page([report(1), report(2)])));
    action();
    const link = await screen.findByRole("link", { name: /View generated/ });
    expect(link.getAttribute("href")).toBe(`/doctor/reports/${uid(12)}`);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it.each([
    [201, "Report generated"],
    [200, "This analysis already had a report"],
  ])("sends once for two clicks and opens it (%i)", async (status, message) => {
    get.mockResolvedValue(reply(page([])));
    post.mockResolvedValue(reply(report(), status));
    action();
    const button = await generate();
    fireEvent.click(button);
    fireEvent.click(button);
    await waitFor(() =>
      expect(push).toHaveBeenCalledWith(`/doctor/reports/${uid(11)}`),
    );
    expect(post).toHaveBeenCalledTimes(1);
    expect(toast.success).toHaveBeenCalledWith(message);
  });

  it("finds the report after a lost reply instead of sending again", async () => {
    get.mockResolvedValueOnce(reply(page([])));
    get.mockResolvedValue(reply(page([report()])));
    post.mockRejectedValue(network());
    action();
    fireEvent.click(await generate());
    await screen.findByRole("link", { name: /View generated/ });
    expect(screen.getByRole("status").textContent).toMatch(/interrupted/);
    expect(post).toHaveBeenCalledTimes(1);
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("offers another attempt only after the server shows there is no report", async () => {
    get.mockResolvedValueOnce(reply(page([])));
    get.mockRejectedValueOnce(network());
    get.mockResolvedValue(reply(page([])));
    post.mockRejectedValue(http(503));
    action();
    fireEvent.click(await generate());
    const check = await screen.findByRole("button", { name: /Check for/ });
    expect(screen.queryByRole("button", { name: /^Generate/ })).toBeNull();
    fireEvent.click(check);
    await generate();
    expect(screen.getByRole("alert").textContent).toMatch(
      /No report was saved/,
    );
    expect(post).toHaveBeenCalledTimes(1);
  });

  it("explains an analysis that is not complete", async () => {
    get.mockResolvedValue(reply(page([])));
    post.mockRejectedValue(http(409));
    action();
    fireEvent.click(await generate());
    expect((await screen.findByRole("alert")).textContent).toMatch(
      /completed analysis/,
    );
    expect(push).not.toHaveBeenCalled();
  });
});

describe("report page", () => {
  const open = vi.fn();
  const details = () =>
    show(
      <ReportDetailsScreen
        reportId={uid(11)}
        onBack={vi.fn()}
        onOpenReport={open}
      />,
    );
  beforeEach(() => open.mockReset());

  it("shows the saved values, and no confidence or explanation", async () => {
    get.mockResolvedValue(reply(prediction("Non-CHD", 0.93499999)));
    const { container } = details();
    await screen.findByText("Non-CHD");
    const text = container.textContent!;
    for (const part of ["0.93499999", "0.935", "Dr <b>Test</b>", "Dr Owner"])
      expect(text).toContain(part);
    expect(text).toContain("Maternal age29");
    expect(text).toContain("Tobacco useSource code 0");
    expect(text).toContain("Saved limits.");
    expect(text).not.toMatch(/\d%|explain|probability/i);
    expect(
      screen
        .getByRole("link", { name: /analysis result/ })
        .getAttribute("href"),
    ).toBe(`/doctor/analyses/${analysisId}/results`);
  });

  it.each([
    [http(404), "Report not found"],
    [http(409), "This report is not available"],
    [network(), "Report could not be loaded"],
    [new Error("x"), "Report could not be verified"],
  ])("names the problem", async (error, title) => {
    get.mockRejectedValue(error);
    const { container } = details();
    await screen.findByText(title);
    expect(container.textContent).not.toContain("CHD");
  });

  async function regenerate() {
    fireEvent.click(await screen.findByRole("button", { name: /Regenerate/ }));
    fireEvent.change(screen.getByLabelText(/Reason/), {
      target: { value: "Stored file is damaged" },
    });
    const send = screen.getByRole("button", { name: "Regenerate report" });
    fireEvent.click(send);
    fireEvent.click(send);
  }
  const versions = (...found: Array<object | Error>) => {
    get.mockImplementation((async (path: string) => {
      if (path !== "/reports") return reply(report());
      const next = found.length > 1 ? found.shift()! : found[0]!;
      if (next instanceof Error) throw next;
      return reply(next);
    }) as never);
  };

  it("makes one new version of the same analysis and opens it", async () => {
    versions(page([report()]));
    post.mockResolvedValue(reply(report(2), 201));
    details();
    await regenerate();
    await waitFor(() => expect(open).toHaveBeenCalledWith(uid(12)));
    expect(post).toHaveBeenCalledTimes(1);
    expect(post.mock.calls[0]!.slice(0, 2)).toEqual([
      `/reports/${uid(11)}/regenerate`,
      { reason: "Stored file is damaged" },
    ]);
  });

  it("opens the new version when only the reply was lost", async () => {
    versions(page([report()]), page([report(), report(2)]));
    post.mockRejectedValue(network());
    details();
    await regenerate();
    await waitFor(() => expect(open).toHaveBeenCalledWith(uid(12)));
    expect(post).toHaveBeenCalledTimes(1);
  });

  it("checks, and does not send again, while the outcome is unknown", async () => {
    versions(page([report()]), network(), page([report(), report(2)]));
    post.mockRejectedValue(network());
    details();
    await regenerate();
    fireEvent.click(
      await screen.findByRole("button", { name: "Check for the new version" }),
    );
    await waitFor(() => expect(open).toHaveBeenCalledWith(uid(12)));
    expect(post).toHaveBeenCalledTimes(1);
  });

  it("says so when no new version was saved", async () => {
    versions(page([report()]));
    post.mockRejectedValue(http(503));
    details();
    await regenerate();
    await screen.findByText(/No new version was saved/);
    expect(open).not.toHaveBeenCalled();
  });
});

describe("report list", () => {
  const asked = () => (get.mock.calls.at(-1)![1] as { params: object }).params;

  it("keeps filters in the address and ignores unknown values", () => {
    const filters = {
      ...DEFAULT_REPORT_FILTERS,
      search: "CHD-1",
      result: "NON_CHD" as const,
      page: 3,
    };
    const query = writeReportFilters(filters);
    expect(readReportFilters(new URLSearchParams(query))).toEqual(filters);
    expect(writeReportFilters(DEFAULT_REPORT_FILTERS)).toBe("");
    expect(
      readReportFilters(
        new URLSearchParams("status=x&page=-1&sort=y&pageSize=9999"),
      ),
    ).toEqual(DEFAULT_REPORT_FILTERS);
  });

  it("asks the server for the next page and links each report with its list", async () => {
    window.history.replaceState(null, "", "/doctor/reports?result=CHD");
    get.mockResolvedValue(
      reply(page([report()], { total: 11, totalPages: 2 })),
    );
    show(<ReportsScreen />);
    const link = await screen.findByRole("link", { name: /^Preview/ });
    expect(link.getAttribute("href")).toBe(
      `/doctor/reports/${uid(11)}?result=CHD`,
    );
    fireEvent.click(screen.getByRole("button", { name: /Next/ }));
    await waitFor(() => expect(asked()).toMatchObject({ page: 2 }));
    expect(window.location.search).toBe("?result=CHD&page=2");
  });

  it("offers nothing to open for an unfinished report", async () => {
    get.mockResolvedValue(
      reply(page([report(1, { status: "FAILED", generatedAt: null })])),
    );
    show(<ReportsScreen />);
    await screen.findByText("Not generated yet");
    expect(screen.queryByRole("link", { name: /^Preview/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /Download/ })).toBeNull();
  });

  it("asks for one case by its id", async () => {
    get.mockResolvedValue(reply(page([])));
    show(<ReportsScreen caseId={uid(2)} />);
    await screen.findByText("This case has no report yet");
    expect(asked()).toMatchObject({ caseId: uid(2), search: "" });
  });

  it("separates an empty list, no match and a failure", async () => {
    get.mockResolvedValue(reply(page([])));
    show(<ReportsScreen />);
    await screen.findByText("No reports generated yet");
    fireEvent.change(screen.getByPlaceholderText(/case reference/), {
      target: { value: "CHD-9" },
    });
    await screen.findByText("No reports match these filters");
    expect(asked()).toMatchObject({ search: "CHD-9" });
    cleanup();
    client.clear();
    client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    get.mockRejectedValue(network());
    show(<ReportsScreen />);
    await screen.findByText("Reports could not be loaded");
  });
});
