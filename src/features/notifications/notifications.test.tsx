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

import { doctorSession } from "@/auth/doctor-session";
import { apiClient } from "@/lib/api-client";
import { ApiError } from "@/lib/api-error";
import {
  getNotifications,
  markNotificationRead,
} from "./api/notifications.api";
import { MobileNotificationDrawer } from "./components/mobile-notification-drawer";
import { NotificationsScreen } from "./components/notifications-screen";
import type {
  Notification,
  NotificationType,
} from "./types/notification.types";
import { getNotificationRoute } from "./utils/get-notification-route";

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast }));

const uid = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const at = "2026-01-02T03:04:05.123456+05:00";
const item = (n: number, more: Partial<Notification> = {}): Notification => ({
  id: uid(n),
  type: "analysis_completed",
  title: `Title ${n}`,
  message: "Research result is available.",
  createdAt: at,
  readAt: null,
  caseId: uid(100),
  reportId: null,
  analysisId: uid(200 + n),
  metadata: { caseReference: "CHD-TEST" },
  ...more,
});

/** A small stand-in for the server. */
let rows: Notification[];
const get = vi.spyOn(apiClient, "get");
const patch = vi.spyOn(apiClient, "patch");
const count = () => rows.filter((x) => !x.readAt).length;
const serve = async (
  url: string,
  config?: { params?: { filter: string; page: number; pageSize: number } },
) => {
  if (url.endsWith("unread-count"))
    return { data: { count: count() }, status: 200 };
  const { filter, page, pageSize } = config!.params!;
  const found = rows.filter(
    (x) =>
      filter === "all" || (filter === "unread" ? !x.readAt : x.type === filter),
  );
  return {
    data: {
      items: found.slice((page - 1) * pageSize, page * pageSize),
      page,
      pageSize,
      totalItems: found.length,
      totalPages: Math.ceil(found.length / pageSize),
      unreadCount: count(),
    },
    status: 200,
  };
};
const save = async (url: string) => {
  if (url.endsWith("read-all")) {
    rows = rows.map((x) => ({ ...x, readAt: x.readAt ?? at }));
    return { data: { readAt: at }, status: 200 };
  }
  rows = rows.map((x) =>
    url.includes(x.id) ? { ...x, readAt: x.readAt ?? at } : x,
  );
  return { data: rows.find((x) => url.includes(x.id)), status: 200 };
};

let client: QueryClient;
const show = (both = false) =>
  render(
    <QueryClientProvider client={client}>
      <NotificationsScreen />
      {both ? <MobileNotificationDrawer /> : null}
    </QueryClientProvider>,
  );
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const filter = (value: string) =>
  fireEvent.change(screen.getByRole("combobox"), { target: { value } });

beforeEach(() => {
  client = new QueryClient({ defaultOptions: { queries: { retryDelay: 1 } } });
  rows = [item(1), item(2), item(3, { readAt: at })];
  get.mockReset().mockImplementation(serve as never);
  patch.mockReset().mockImplementation(save as never);
  toast.success.mockReset();
  toast.error.mockReset();
});
afterEach(() => {
  cleanup();
  client.clear();
});

describe("notification replies", () => {
  const list = () => getNotifications({ filter: "all", page: 1, pageSize: 10 });
  it.each([
    ["an unknown type", { type: "promotion" }],
    ["a path as identifier", { caseId: "../../admin" }],
    ["an address as identifier", { reportId: "https://example.com" }],
    ["an invalid time", { createdAt: "yesterday" }],
  ])("are refused with %s", async (_name, more) => {
    rows = [item(1, more as never)];
    await expect(list()).rejects.toThrow();
  });
  it("accept older records without an analysis", async () => {
    rows = [item(1, { analysisId: undefined })];
    expect((await list()).items).toHaveLength(1);
  });
  it("confirm only the requested record", async () => {
    patch.mockResolvedValueOnce({
      data: item(2, { readAt: at }),
      status: 200,
    } as never);
    await expect(markNotificationRead(uid(1))).rejects.toThrow();
    patch.mockResolvedValueOnce({ data: item(1), status: 200 } as never);
    await expect(markNotificationRead(uid(1))).rejects.toThrow();
  });
});

describe("notification links", () => {
  const link = (type: NotificationType, more: Partial<Notification> = {}) =>
    getNotificationRoute(item(1, { type, ...more }));
  const none = { analysisId: null, caseId: null };
  it("open the exact record", () => {
    expect(link("analysis_completed")).toBe(
      `/doctor/analyses/${uid(201)}/results`,
    );
    expect(link("analysis_failed")).toBe(
      `/doctor/analyses/${uid(201)}/results`,
    );
    expect(link("report_ready", { reportId: uid(5) })).toBe(
      `/doctor/reports/${uid(5)}`,
    );
    expect(link("feedback_requested")).toBe(
      `/doctor/cases/${uid(100)}/feedback?analysis=${uid(201)}`,
    );
  });
  it("fall back to a page that exists", () => {
    expect(link("analysis_completed", { analysisId: null })).toBe(
      `/doctor/cases/${uid(100)}/analysis`,
    );
    expect(link("analysis_failed", { analysisId: undefined })).toBe(
      `/doctor/cases/${uid(100)}/analysis`,
    );
    expect(link("analysis_completed", none)).toBe("/doctor/history");
    expect(link("feedback_requested", none)).toBe("/doctor/history");
    expect(link("report_ready")).toBe("/doctor/reports");
    expect(link("security_alert", none)).toBe("/doctor/profile");
    expect(link("system", none)).toBe("/doctor/notifications");
  });
});

describe("notifications", () => {
  it("lists the records in the order of the server, with their case", async () => {
    show();
    await screen.findByText("Title 1");
    expect(
      screen.getAllByRole("heading", { level: 3 }).map((x) => x.textContent),
    ).toEqual(["Title 1", "Title 2", "Title 3"]);
    expect(screen.getAllByText("CHD-TEST")).toHaveLength(3);
    expect(
      screen.getByRole("link", { name: "Unread: Title 1, CHD-TEST" }),
    ).toBeTruthy();
    expect(screen.queryByText("Completed")).toBeNull(); // a status that nobody sent
  });

  it("uses the server's count, not the rows on the page", async () => {
    rows = Array.from({ length: 12 }, (_, n) => item(n + 1));
    show(true);
    expect(
      await screen.findByLabelText("12 unread notifications"),
    ).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(10);
    fireEvent.click(button(/Next/));
    await screen.findByText("Title 11");
  });

  it("marks one as read everywhere, and keeps it after a new visit", async () => {
    show(true);
    fireEvent.click(
      await screen.findByRole("button", { name: "Mark Title 1 as read" }),
    );
    await screen.findByLabelText("1 unread notification");
    expect(
      screen.queryByRole("button", { name: "Mark Title 1 as read" }),
    ).toBeNull();
    expect(patch).toHaveBeenCalledTimes(1);
    cleanup();
    client.clear();
    show(true);
    await screen.findByLabelText("1 unread notification");
  });

  it("does not count a read notification twice", async () => {
    show(true);
    await screen.findByText("Title 1");
    rows = rows.map((x) => ({ ...x, readAt: x.readAt ?? at })); // read in another tab
    rows.unshift(item(9));
    fireEvent.click(button("Mark Title 1 as read"));
    await screen.findByLabelText("1 unread notification");
    await screen.findByText("Title 9");
  });

  it("marks all as read, and shows one that arrived in between", async () => {
    show(true);
    await screen.findByText("Title 1");
    patch.mockImplementationOnce((async (url: string) => {
      const answer = await save(url);
      rows.unshift(item(9));
      return answer;
    }) as never);
    fireEvent.click(button("Mark all read"));
    await screen.findByLabelText("1 unread notification");
    await screen.findByText("Title 9");
    expect(toast.success).toHaveBeenCalledTimes(1);
  });

  it("returns from a page that no longer exists", async () => {
    rows = Array.from({ length: 11 }, (_, n) => item(n + 1));
    show();
    await screen.findByText("Title 1");
    filter("unread");
    await waitFor(() =>
      expect(get.mock.lastCall![1]).toMatchObject({
        params: { filter: "unread" },
      }),
    );
    await waitFor(() =>
      expect(button(/Next/)).toHaveProperty("disabled", false),
    );
    fireEvent.click(button(/Next/));
    fireEvent.click(
      await screen.findByRole("button", { name: "Mark Title 11 as read" }),
    );
    await screen.findByText("Page 1 of 1");
    await waitFor(() =>
      expect(screen.getAllByRole("listitem")).toHaveLength(10),
    );
  });

  it("offers only filters that can find something, and explains an empty one", async () => {
    show();
    await screen.findByText("Title 1");
    expect(
      screen.getAllByRole("option").map((x) => (x as HTMLOptionElement).value),
    ).toEqual([
      "all",
      "unread",
      "analysis_completed",
      "analysis_failed",
      "report_ready",
    ]);
    filter("report_ready");
    await screen.findByText("No notifications match this filter");
  });

  it("says when there is nothing, and when the server did not answer", async () => {
    rows = [];
    show(true);
    await screen.findByText("No notifications");
    expect(screen.queryByLabelText(/unread notification/)).toBeNull();
    cleanup();
    client.clear();
    get.mockRejectedValue(new ApiError("http", "Unavailable.", 503));
    show(true);
    await screen.findByText("Unable to load notifications");
    fireEvent.click(button("Open notifications"));
    await screen.findByText("Unread count unavailable");
    expect(screen.queryByText(/^0/)).toBeNull();
  });

  it("reads the list of a menu only while it is open", async () => {
    render(
      <QueryClientProvider client={client}>
        <MobileNotificationDrawer />
      </QueryClientProvider>,
    );
    await screen.findByLabelText("2 unread notifications");
    expect(get.mock.calls.map(([url]) => url)).toEqual([
      "/notifications/unread-count",
    ]);
    fireEvent.click(button("Open notifications"));
    await screen.findByText("Title 1");
  });

  it("keeps the saved state after a failure", async () => {
    show(true);
    await screen.findByText("Title 1");
    patch.mockRejectedValueOnce(new ApiError("network", "No connection."));
    fireEvent.click(button("Mark Title 1 as read"));
    await waitFor(() => expect(toast.error).toHaveBeenCalledTimes(1));
    await screen.findByLabelText("2 unread notifications");
    expect(button("Mark Title 1 as read")).toBeTruthy();
  });

  it("changes nothing for the next account", async () => {
    const account = new AbortController();
    vi.spyOn(doctorSession(client), "accountSignal", "get").mockReturnValue(
      account.signal,
    );
    show();
    await screen.findByText("Title 1");
    let answer: (value: unknown) => void = () => {};
    patch.mockImplementationOnce(
      (() => new Promise((resolve) => (answer = resolve))) as never,
    );
    fireEvent.click(button("Mark all read"));
    await waitFor(() => expect(patch).toHaveBeenCalled());
    const reads = get.mock.calls.length;
    await act(async () => {
      account.abort();
      answer({ data: { readAt: at }, status: 200 });
      await new Promise((done) => setTimeout(done, 10));
    });
    expect(toast.success).not.toHaveBeenCalled();
    expect(get.mock.calls).toHaveLength(reads);
    expect(button("Mark Title 1 as read")).toBeTruthy();
    expect(localStorage.length + sessionStorage.length).toBe(0);
  });
});
