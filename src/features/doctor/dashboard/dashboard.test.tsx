// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { doctorSession } from "@/auth/doctor-session";
import { apiClient } from "@/lib/api-client";
import { ApiError } from "@/lib/api-error";
import { getDoctorDashboard } from "./api/dashboard.api";
import { AiServiceStatus } from "./components/ai-service-status";
import { CaseStatusChart } from "./components/case-status-chart";
import { CaseTrendChart } from "./components/case-trend-chart";
import { DoctorDashboardScreen } from "./components/doctor-dashboard-screen";
import { GestationalAgeChart } from "./components/gestational-age-chart";
import { PredictionDistributionChart } from "./components/prediction-distribution-chart";
import { RecentCasesTable } from "./components/recent-cases-table";
import type { DoctorDashboardData, RecentCase } from "./types/dashboard.types";
import { formatCount, formatUtcDay } from "./utils/dashboard.utils";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("next/dynamic", () => ({ default: () => () => null }));
vi.mock("react-countup", () => ({
  default: ({
    end,
    formattingFn,
  }: {
    end: number;
    formattingFn: (n: number) => string;
  }) => <span>{formattingFn(end)}</span>,
}));
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast }));

const uid = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const at = "2026-01-02T03:04:05.123456+05:00";

const recent = (n: number, more: Partial<RecentCase> = {}): RecentCase => ({
  id: uid(n),
  caseReference: `CHD-${n}`,
  gestationalAgeWeeks: null,
  submittedAt: at,
  prediction: "pending",
  predictionScore: null,
  status: "draft",
  analysisId: null,
  ...more,
});
const metric = (value: number) => ({
  value,
  changePercentage: null,
  comparisonLabel: "Selected period (UTC)",
});
const board = (
  total = 0,
  more: Partial<DoctorDashboardData> = {},
): DoctorDashboardData => ({
  doctorName: "Dr Test",
  lastUpdatedAt: at,
  metrics: {
    totalCases: metric(total),
    chdCases: metric(0),
    nonChdCases: metric(0),
    pendingCases: metric(0),
  },
  caseTrend: [],
  predictionDistribution: [],
  caseStatus: [],
  recentCases: [],
  aiService: {
    status: "operational",
    latencyMs: null,
    modelVersion: "test-1",
    lastCheckedAt: at,
  },
  ...more,
});

const get = vi.spyOn(apiClient, "get");
const reply = (data: unknown) => ({ data: { data }, status: 200 }) as never;
let boards: (range: string, signal?: AbortSignal) => unknown;
let unread = 0;
let client: QueryClient;
const show = () =>
  render(
    <QueryClientProvider client={client}>
      <DoctorDashboardScreen />
    </QueryClientProvider>,
  );
const card = (title: string) =>
  screen.getByText(title, { selector: "dt" }).parentElement!;
const range = () =>
  screen.getByRole<HTMLSelectElement>("combobox", {
    name: "Dashboard time range",
  });
const calls = () =>
  get.mock.calls.filter(([url]) => url === "/doctor/dashboard").length;

beforeEach(() => {
  client = new QueryClient({ defaultOptions: { queries: { retryDelay: 1 } } });
  boards = () => reply(board(3));
  unread = 0;
  push.mockReset();
  toast.success.mockReset();
  toast.error.mockReset();
  get
    .mockReset()
    .mockImplementation((async (
      url: string,
      config: { params: { range: string }; signal: AbortSignal },
    ) =>
      url === "/doctor/dashboard"
        ? boards(config.params.range, config.signal)
        : { data: { count: unread }, status: 200 }) as never);
});
afterEach(() => {
  cleanup();
  client.clear();
});

describe("dashboard reply", () => {
  const read = (data: unknown) => {
    boards = () => reply(data);
    return getDoctorDashboard({ range: "7d" });
  };
  it("is returned as sent, zeros and nulls included", async () => {
    expect(await read(board())).toEqual(board());
    expect(get.mock.calls[0]![1]).toMatchObject({ params: { range: "7d" } });
  });
  it.each([
    [
      "an unknown class",
      { predictionDistribution: [{ key: "Maybe_CHD", value: 1 }] },
    ],
    ["an unknown status", { caseStatus: [{ key: "done", value: 1 }] }],
    [
      "a missing count",
      { metrics: { ...board().metrics, chdCases: undefined } },
    ],
    [
      "a negative count",
      { metrics: { ...board().metrics, chdCases: metric(-1) } },
    ],
    [
      "a class without a score",
      { recentCases: [recent(1, { prediction: "chd" })] },
    ],
    [
      "a score without a class",
      { recentCases: [recent(1, { predictionScore: 0.2 })] },
    ],
    [
      "an invalid day",
      {
        caseTrend: [
          { date: "2026-02-31", totalCases: 1, chdCases: 0, nonChdCases: 0 },
        ],
      },
    ],
  ])("is refused with %s", async (_name, more) => {
    await expect(read(board(1, more as never))).rejects.toThrow();
  });
});

describe("dashboard values", () => {
  it("are exact", () => {
    expect([0, 999, 1234, 1234567].map(formatCount)).toEqual([
      "0",
      "999",
      "1,234",
      "1,234,567",
    ]);
  });
  it("keep a UTC day in every time zone", () => {
    expect(formatUtcDay("2026-01-31")).toBe("Jan 31");
  });
});

describe("dashboard charts", () => {
  const shares = () =>
    screen.queryAllByRole("listitem").map((x) => x.textContent);
  it.each([
    [[{ key: "CHD" as const, value: 2 }], ["CHD2100.0%", "Non-CHD00.0%"]],
    [[{ key: "Non_CHD" as const, value: 2 }], ["CHD00.0%", "Non-CHD2100.0%"]],
    [
      [
        { key: "Non_CHD" as const, value: 3 },
        { key: "CHD" as const, value: 1 },
      ],
      ["CHD125.0%", "Non-CHD375.0%"],
    ],
    [[], []],
    [[{ key: "CHD" as const, value: 0 }], []],
  ])("share of predictions %#", (data, expected) => {
    render(<PredictionDistributionChart data={data} />);
    expect(shares()).toEqual(expected);
    if (!expected.length)
      expect(screen.getByText(/No prediction data/)).toBeTruthy();
  });

  it("names and orders the workflow steps", () => {
    render(
      <CaseStatusChart
        data={[
          { key: "archived", value: 1 },
          { key: "ready_for_analysis", value: 1200 },
          { key: "draft", value: 2 },
        ]}
      />,
    );
    expect(shares()).toEqual([
      "Draft2",
      "Ready for Analysis1,200",
      "Archived1",
    ]);
  });

  it("explains an empty and an all-zero trend", () => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    const day = (date: string, totalCases: number) => ({
      date,
      totalCases,
      chdCases: 0,
      nonChdCases: 0,
    });
    const { rerender } = render(<CaseTrendChart data={[]} />);
    expect(screen.getByText(/No case trend data/)).toBeTruthy();
    rerender(<CaseTrendChart data={[day("2026-01-01", 0)]} />);
    expect(screen.getByText(/No case trend data/)).toBeTruthy();
    rerender(
      <CaseTrendChart data={[day("2025-12-31", 0), day("2026-01-01", 1)]} />,
    );
    expect(screen.getByRole("img").getAttribute("aria-label")).toContain(
      "from Dec 31, 2025 to Jan 1, 2026",
    );
    vi.unstubAllGlobals();
  });

  it("places recorded weeks only, and says what is left out", () => {
    const cases = [
      recent(1, { gestationalAgeWeeks: 10 }),
      recent(2, {
        gestationalAgeWeeks: 42,
        prediction: "non-chd",
        predictionScore: 0.1,
      }),
      recent(3),
      recent(4, { gestationalAgeWeeks: 3 }),
    ];
    render(<GestationalAgeChart cases={cases} onCaseSelect={push} />);
    const dots = screen.getAllByRole("button");
    expect(dots.map((x) => x.style.left)).toEqual(["0%", "100%"]);
    expect(dots[1]!.getAttribute("aria-label")).toBe(
      "Open CHD-2: week 42, Non-CHD",
    );
    expect(screen.getByText(/2 recent cases are not shown/)).toBeTruthy();
  });
});

describe("recent cases", () => {
  const table = (cases: RecentCase[]) =>
    render(
      <RecentCasesTable
        cases={cases}
        onCaseSelect={push}
        onViewAll={vi.fn()}
      />,
    );
  it("open the case, and the exact analysis of the prediction", () => {
    table([
      recent(1, {
        prediction: "chd",
        predictionScore: 0.9412,
        analysisId: uid(50),
        status: "completed",
      }),
      recent(2, { status: "failed" }),
    ]);
    const links = screen.getAllByRole("link", {
      name: "CHD: open the result of CHD-1",
    });
    expect(new Set(links.map((x) => x.getAttribute("href")))).toEqual(
      new Set([`/doctor/analyses/${uid(50)}/results`]),
    );
    expect(screen.queryByRole("link", { name: /CHD-2/ })).toBeNull();
    fireEvent.click(
      screen.getAllByRole("button", { name: "Open case CHD-2" })[0]!,
    );
    expect(push).toHaveBeenCalledWith(uid(2));
    expect(screen.getAllByText("0.9412").length).toBeGreaterThan(0);
    expect(screen.queryByText(/%|confidence/i)).toBeNull();
  });
  it("tell an empty period from a search without a match", () => {
    table([]);
    expect(
      screen.getByText("No cases were created in this period."),
    ).toBeTruthy();
    cleanup();
    table([recent(1)]);
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "zzz" },
    });
    expect(screen.getByText(/Try a different case reference/)).toBeTruthy();
  });
});

describe("AI service", () => {
  const service = board().aiService;
  const status = (more: object, isCurrent = true) => {
    render(
      <AiServiceStatus
        service={{ ...service, ...more }}
        isCurrent={isCurrent}
        isRefreshing={false}
        onRefresh={vi.fn()}
      />,
    );
    return (label: string) => card(label).lastElementChild!.textContent;
  };
  it("shows an available service without inventing a latency", () => {
    const value = status({});
    expect([value("Status"), value("Model"), value("Latency")]).toEqual([
      "Operational",
      "test-1",
      "Not measured",
    ]);
  });
  it("shows a measured zero and an unavailable service", () => {
    const value = status({
      status: "offline",
      modelVersion: null,
      latencyMs: 0,
    });
    expect([value("Status"), value("Model"), value("Latency")]).toEqual([
      "Offline",
      "Not reported",
      "0 ms",
    ]);
  });
  it("is unknown when the last check had no answer", () => {
    expect(status({}, false)("Status")).toBe("Unknown");
  });
});

describe("dashboard screen", () => {
  it("shows nothing invented while loading, and real zeros afterwards", async () => {
    let answer: (value: unknown) => void = () => {};
    boards = () => new Promise((resolve) => (answer = resolve));
    show();
    await waitFor(() => expect(calls()).toBe(1));
    expect(document.querySelector("dt")).toBeNull();
    await act(async () => answer(reply(board())));
    await waitFor(() => expect(card("Total cases").textContent).toContain("0"));
    expect(card("CHD predictions").textContent).toContain("0");
  });

  it("never shows a late reply of an earlier period", async () => {
    show();
    await waitFor(() => card("Total cases"));
    const pending: Record<
      string,
      { resolve: (x: unknown) => void; signal?: AbortSignal }
    > = {};
    boards = (r, signal) =>
      new Promise((resolve) => (pending[r] = { resolve, signal }));
    fireEvent.change(range(), { target: { value: "7d" } });
    await waitFor(() => expect(pending["7d"]).toBeTruthy());
    expect(
      card("Total cases").closest("[aria-busy]")!.getAttribute("aria-busy"),
    ).toBe("true");
    fireEvent.change(range(), { target: { value: "90d" } });
    await waitFor(() => expect(pending["90d"]).toBeTruthy());
    expect(pending["7d"]!.signal!.aborted).toBe(true);
    await act(async () => pending["90d"]!.resolve(reply(board(90))));
    await waitFor(() =>
      expect(card("Total cases").textContent).toContain("90"),
    );
    await act(async () => pending["7d"]!.resolve(reply(board(7))));
    expect(card("Total cases").textContent).toContain("90");
    expect(range().value).toBe("90d");
  });

  it("keeps the numbers and says so when an update fails", async () => {
    show();
    await waitFor(() => card("Total cases"));
    boards = () => Promise.reject(new ApiError("network", "No connection."));
    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
    await screen.findByText(/could not be updated/);
    expect(card("Total cases").textContent).toContain("3");
    expect(card("Status").textContent).toContain("Unknown");
    expect(toast.error).toHaveBeenCalledTimes(1);
  });

  it("shows no numbers when nothing could be read", async () => {
    boards = () => Promise.reject(new ApiError("http", "Unavailable.", 503));
    show();
    const alert = await screen.findByRole("alert");
    expect(within(alert).getByText("Dashboard unavailable")).toBeTruthy();
    expect(document.querySelector("dt")).toBeNull();
    boards = () => reply(board(5));
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(card("Total cases").textContent).toContain("5"));
  });

  it("is read again when a new notification arrives, not when one is read", async () => {
    unread = 1;
    show();
    await waitFor(() => card("Total cases"));
    const set = (count: number) =>
      act(async () => {
        client.setQueryData(["notifications", "unread-count"], count);
        await new Promise((done) => setTimeout(done, 10));
      });
    await waitFor(() =>
      expect(client.getQueryData(["notifications", "unread-count"])).toBe(1),
    );
    await set(0);
    expect(calls()).toBe(1);
    boards = () => reply(board(4));
    await set(1);
    await waitFor(() => expect(card("Total cases").textContent).toContain("4"));
    expect(calls()).toBe(2);
  });

  it("says nothing after the account changed", async () => {
    show();
    await waitFor(() => card("Total cases"));
    const account = new AbortController();
    vi.spyOn(doctorSession(client), "accountSignal", "get").mockReturnValue(
      account.signal,
    );
    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
    account.abort();
    await waitFor(() => expect(calls()).toBe(2));
    await act(() => new Promise((done) => setTimeout(done, 10)));
    expect(toast.success).not.toHaveBeenCalled();
    expect(localStorage.length + sessionStorage.length).toBe(0);
  });
});
