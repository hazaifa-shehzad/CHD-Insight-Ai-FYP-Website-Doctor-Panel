// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { apiClient } from "@/lib/api-client";
import { ApiError } from "@/lib/api-error";
import { HistoryScreen } from "./components/history-screen";
import type { CaseHistoryItem, HistoryQuery } from "./types/history.types";
import {
  DEFAULT_HISTORY_QUERY,
  readHistoryQuery,
  writeHistoryQuery,
} from "./utils/history-query.utils";

vi.mock("next/navigation", async () => {
  const { useSyncExternalStore } = await import("react");
  const listen = (changed: () => void) => {
    const timer = setInterval(changed, 10);
    return () => clearInterval(timer);
  };
  return {
    useSearchParams: () =>
      new URLSearchParams(
        useSyncExternalStore(listen, () => window.location.search),
      ),
  };
});

const uid = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const at = "2026-01-01T00:00:00+00:00";
const item = (
  n: number,
  more: Partial<CaseHistoryItem> = {},
): CaseHistoryItem => ({
  id: uid(n),
  caseReference: `CHD-${n}`,
  studyDate: "2026-01-01",
  referringClinician: "Dr Test",
  facility: "Test hospital",
  priority: "routine",
  clinicalCompletion: 3.8461538461538463,
  status: "completed",
  predictionResult: "chd",
  modelVersion: "test-1",
  analysisId: uid(100 + n),
  createdAt: at,
  updatedAt: at,
  ...more,
});

const get = vi.spyOn(apiClient, "get");
const asked = (url: unknown) =>
  new URLSearchParams(String(url).split("?")[1] ?? "");
let rows: CaseHistoryItem[];
let total: number | undefined;
/** Answers like the server: the asked page, and the count of all matches. */
const answer = (url: unknown) => {
  const params = asked(url);
  const page = Number(params.get("page"));
  const pageSize = Number(params.get("pageSize"));
  const count = total ?? rows.length;
  const totalPages = Math.ceil(count / pageSize);
  return {
    data: {
      items: page > totalPages ? [] : rows.slice(0, pageSize),
      page,
      pageSize,
      totalItems: count,
      totalPages,
    },
  } as never;
};
let client: QueryClient;
const show = (address = "") => {
  window.history.replaceState(null, "", `/doctor/history${address}`);
  render(
    <QueryClientProvider client={client}>
      <HistoryScreen />
    </QueryClientProvider>,
  );
};
const last = () => asked(get.mock.calls.at(-1)![0]);
const search = () => screen.getByRole<HTMLInputElement>("searchbox");
const type = (value: string) =>
  fireEvent.change(search(), { target: { value } });
const wait = (ms: number) =>
  act(async () => {
    await new Promise((done) => setTimeout(done, ms));
  });
const href = (name: string) =>
  screen.getByRole("link", { name }).getAttribute("href");

beforeEach(() => {
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  rows = [item(1)];
  total = undefined;
  get.mockReset().mockImplementation(async (url) => answer(url));
});
afterEach(() => {
  cleanup();
  client.clear();
});

describe("history address", () => {
  it("keeps the list state and refuses unknown values", () => {
    const state: HistoryQuery = {
      search: "CHD-1 & more",
      status: "archived",
      dateFrom: "2026-01-01",
      dateTo: "2026-01-31",
      page: 3,
      pageSize: 25,
      sortBy: "caseReference",
      sortDirection: "asc",
    };
    expect(
      readHistoryQuery(new URLSearchParams(writeHistoryQuery(state))),
    ).toEqual(state);
    expect(writeHistoryQuery(DEFAULT_HISTORY_QUERY)).toBe("");
    expect(
      readHistoryQuery(
        new URLSearchParams(
          "status=x&dateFrom=2026-02-30&dateTo=0000-01-01&page=-1&pageSize=1000&sortBy=x&sortDirection=x",
        ),
      ),
    ).toEqual(DEFAULT_HISTORY_QUERY);
  });
});

describe("history", () => {
  it("opens exactly the analysis of each row", async () => {
    rows = [
      item(1),
      item(2, { predictionResult: "non_chd", status: "archived" }),
      item(3, { predictionResult: "analysis_failed", status: "failed" }),
      item(4, { predictionResult: "in_progress", status: "processing" }),
      item(5, {
        predictionResult: "not_analysed",
        status: "draft",
        analysisId: null,
        modelVersion: null,
      }),
      item(6, { predictionResult: "no_result" }),
    ];
    show();
    await screen.findByText("CHD-1");
    expect(href("Open result: CHD-1")).toBe(
      `/doctor/analyses/${uid(101)}/results`,
    );
    expect(href("Open result: CHD-2")).toBe(
      `/doctor/analyses/${uid(102)}/results`,
    );
    expect(href("View analysis: CHD-3")).toBe(
      `/doctor/analyses/${uid(103)}/processing`,
    );
    expect(href("View progress: CHD-4")).toBe(
      `/doctor/analyses/${uid(104)}/processing`,
    );
    expect(href("Open case: CHD-5")).toBe(`/doctor/cases/${uid(5)}`);
    expect(href("All analyses of CHD-3")).toBe(
      `/doctor/cases/${uid(3)}/analysis`,
    );
    expect(href("Reports of CHD-1")).toBe(`/doctor/cases/${uid(1)}/reports`);
    expect(screen.queryByRole("link", { name: "Reports of CHD-5" })).toBeNull();
    for (const label of ["CHD", "Non-CHD", "Not analysed", "No result"])
      expect(screen.getAllByText(label)).toHaveLength(1);
    expect(screen.getAllByText("Clinical data 4% complete")).toHaveLength(6);
  });

  it("tells an empty account apart from an empty search", async () => {
    rows = [];
    show();
    await screen.findByText("No cases yet.");
    cleanup();
    client.clear();
    show("?status=failed");
    await screen.findByText("No cases match these filters.");
  });

  it("waits for a pause, asks the server and returns to page 1", async () => {
    total = 30;
    show("?page=2");
    await screen.findByText("Page 2 of 3");
    const before = get.mock.calls.length;
    for (const text of ["C", "CH", "CHD "]) type(text);
    await wait(400);
    expect(get.mock.calls.length).toBe(before + 1);
    expect([last().get("search"), last().get("page")]).toEqual(["CHD", "1"]);
    expect(window.location.search).toBe("?search=CHD");
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    await waitFor(() => expect(window.location.search).toBe(""));
    expect(search().value).toBe("");
  });

  it("does not show the answer of an older search", async () => {
    const signals: AbortSignal[] = [];
    let release!: () => void;
    get.mockImplementation((url, config) => {
      if (asked(url).get("search") !== "old")
        return Promise.resolve(answer(url));
      signals.push(config!.signal as AbortSignal);
      return new Promise((done) => {
        release = () => done(answer(url));
      }) as never;
    });
    show("?search=old");
    await waitFor(() => expect(signals).toHaveLength(1));
    rows = [item(2)];
    type("new");
    await screen.findByText("CHD-2");
    expect(signals[0].aborted).toBe(true);
    rows = [item(1)];
    await act(async () => release());
    await wait(20);
    expect(screen.getByText("CHD-2")).toBeTruthy();
    expect(screen.queryByText("CHD-1")).toBeNull();
  });

  it("filters, sorts and pages on the server", async () => {
    total = 60;
    show();
    await screen.findByText("Page 1 of 6");
    fireEvent.click(screen.getByRole("button", { name: /Next/ }));
    await screen.findByText("Page 2 of 6");
    fireEvent.change(screen.getByLabelText("Filter by status"), {
      target: { value: "failed" },
    });
    await waitFor(() => expect(last().get("status")).toBe("failed"));
    expect(last().get("page")).toBe("1");
    fireEvent.click(screen.getByRole("button", { name: "Case" }));
    await waitFor(() => expect(last().get("sortBy")).toBe("caseReference"));
    expect(last().get("sortDirection")).toBe("asc");
    await waitFor(() =>
      expect(
        screen
          .getByRole("columnheader", { name: "Case" })
          .getAttribute("aria-sort"),
      ).toBe("ascending"),
    );
    fireEvent.change(await screen.findByLabelText("Rows"), {
      target: { value: "25" },
    });
    await screen.findByText("Page 1 of 3");
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    await waitFor(() => expect(last().get("status")).toBeNull());
    // Reset clears the filters and keeps the chosen order and size.
    expect(window.location.search).toBe(
      "?sortBy=caseReference&sortDirection=asc&pageSize=25",
    );
  });

  it("returns to the last page when the list became shorter", async () => {
    total = 15;
    show("?page=9");
    await screen.findByText("Page 2 of 2");
    expect(window.location.search).toBe("?page=2");
  });

  it("does not ask for a range that ends before it starts", async () => {
    show("?dateFrom=2026-02-02&dateTo=2026-02-01");
    expect((await screen.findByRole("alert")).textContent).toMatch(
      /on or before/,
    );
    expect(get).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Study date to"), {
      target: { value: "2026-02-02" },
    });
    await screen.findByText("CHD-1");
    expect([last().get("dateFrom"), last().get("dateTo")]).toEqual([
      "2026-02-02",
      "2026-02-02",
    ]);
  });

  it("keeps the filters after a failure and hides older rows", async () => {
    show("?status=completed");
    await screen.findByText("CHD-1");
    get.mockRejectedValue(new ApiError("http", "Refused.", 503));
    await act(async () => {
      await client.refetchQueries();
    });
    await screen.findByText("Unable to load case history");
    expect(screen.queryByText("CHD-1")).toBeNull();
    expect(window.location.search).toBe("?status=completed");
    get.mockImplementation(async (url) => answer(url));
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    await screen.findByText("CHD-1");
  });

  it.each<[string, Partial<Record<keyof CaseHistoryItem, unknown>>]>([
    ["a class without an analysis", { analysisId: null }],
    ["an unknown class", { predictionResult: "CHD" }],
    ["an unknown status", { status: "done" }],
    ["a result without a model", { modelVersion: null }],
    ["a broken date", { updatedAt: "yesterday" }],
  ])("refuses %s", async (_name, change) => {
    rows = [{ ...item(1), ...change } as CaseHistoryItem];
    show();
    await screen.findByText("Unable to load case history");
  });
});
