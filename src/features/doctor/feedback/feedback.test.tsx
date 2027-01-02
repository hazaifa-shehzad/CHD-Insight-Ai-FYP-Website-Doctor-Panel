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
import { getFeedback, submitFeedback } from "./api/feedback.api";
import { FeedbackScreen } from "./components/feedback-screen";
import { feedbackSchema } from "./schemas/feedback.schema";
import type {
  FeedbackContext,
  FeedbackRecord,
  SubmitFeedbackInput,
} from "./types/feedback.types";

let search = "";
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(search),
}));
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast }));
const caseState = vi.hoisted(() => ({ status: "completed" }));
vi.mock("@/features/cases/hooks/use-case", () => ({
  useCase: () => ({
    data: { status: caseState.status },
    isPending: false,
    isFetching: false,
    isError: false,
    refetch: vi.fn(),
  }),
}));

const uid = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const caseId = uid(1);
const analysisId = uid(2);
const at = (minute: number) =>
  `2026-01-01T00:${String(minute).padStart(2, "0")}:00.123456Z`;

const record = (more: Partial<FeedbackRecord> = {}): FeedbackRecord => ({
  id: uid(9),
  caseId,
  analysisId,
  caseReference: "CHD-TEST",
  predictionLabel: "CHD",
  status: "inconsistent",
  clinicalLabel: "non_chd",
  comments: "Saved words",
  submittedAt: at(1),
  updatedAt: at(1),
  ...more,
});
const context = (
  existingFeedback: FeedbackRecord | null = null,
  more: Partial<FeedbackContext> = {},
): FeedbackContext => ({
  caseId,
  analysisId,
  caseReference: "CHD-TEST",
  predictionLabel: "CHD",
  analysisCompletedAt: at(0),
  modelVersion: "test-1",
  existingFeedback,
  ...more,
});
const sent = (
  more: Partial<SubmitFeedbackInput> = {},
): SubmitFeedbackInput => ({
  caseId,
  analysisId,
  expectedUpdatedAt: null,
  status: "consistent",
  clinicalLabel: null,
  comments: null,
  ...more,
});

const get = vi.spyOn(apiClient, "get");
const put = vi.spyOn(apiClient, "put");
const reply = (data: unknown, status = 200) => ({ data, status }) as never;
const http = (status: number) => new ApiError("http", "Refused.", status);
const network = () => new ApiError("network", "Unable to reach the server.");

/** A small stand-in for the server: one analysis, one saved record. */
let server: FeedbackContext;
const store = (input: SubmitFeedbackInput, updatedAt = at(5)) => {
  const saved = record({
    status: input.status,
    clinicalLabel: input.clinicalLabel,
    comments: input.comments,
    updatedAt,
  });
  server = { ...server, existingFeedback: saved };
  return saved;
};

let client: QueryClient;
const show = () =>
  render(
    <QueryClientProvider client={client}>
      <FeedbackScreen caseId={caseId} />
    </QueryClientProvider>,
  );
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const radio = (name: RegExp) =>
  screen.getByRole<HTMLInputElement>("radio", { name });
const comments = () => screen.getByRole<HTMLTextAreaElement>("textbox");
const write = (value: string) =>
  fireEvent.change(comments(), { target: { value } });
const lastSent = () => put.mock.calls.at(-1)![1] as SubmitFeedbackInput;
const refresh = () =>
  act(async () => {
    await client.refetchQueries({ queryKey: ["doctor", "feedback"] });
    await new Promise((done) => setTimeout(done, 10));
  });

beforeEach(() => {
  client = new QueryClient();
  server = context();
  search = "";
  caseState.status = "completed";
  get.mockReset().mockImplementation(async () => reply(server));
  put
    .mockReset()
    .mockImplementation(async (_url, body) =>
      reply(store(body as SubmitFeedbackInput)),
    );
  toast.success.mockReset();
});
afterEach(() => {
  cleanup();
  client.clear();
});

describe("feedback replies", () => {
  it("reads the context of the requested case", async () => {
    server = context(record());
    expect(await getFeedback(caseId)).toEqual(server);
    expect(get.mock.calls[0]![0]).toBe(`/doctor/cases/${caseId}/feedback`);
  });

  it.each([
    ["another case", context(null, { caseId: uid(8) })],
    ["feedback of another analysis", context(record({ analysisId: uid(8) }))],
    ["feedback of another case", context(record({ caseId: uid(8) }))],
    ["an unknown status", context(record({ status: "agree" as never }))],
    [
      "an unknown label",
      context(record({ clinicalLabel: "Non-CHD" as never })),
    ],
    ["a missing analysis", { ...context(), analysisId: undefined }],
  ])("refuses %s", async (_name, data) => {
    get.mockResolvedValue(reply(data));
    await expect(getFeedback(caseId)).rejects.toMatchObject({
      kind: "invalid",
    });
  });

  it("accepts a save only when the reply holds what was sent", async () => {
    put.mockResolvedValueOnce(
      reply(
        record({ status: "consistent", clinicalLabel: null, comments: null }),
      ),
    );
    await expect(submitFeedback(sent())).resolves.toMatchObject({ analysisId });
    for (const wrong of [
      record(),
      record({
        status: "consistent",
        clinicalLabel: null,
        comments: null,
        analysisId: uid(8),
      }),
      record({
        status: "consistent",
        clinicalLabel: null,
        comments: null,
        caseId: uid(8),
      }),
    ]) {
      put.mockResolvedValueOnce(reply(wrong));
      await expect(submitFeedback(sent())).rejects.toMatchObject({
        kind: "invalid",
      });
    }
  });

  it("never sends an identifier that is not a case id", async () => {
    await expect(getFeedback("../admin")).rejects.toThrow();
    expect(get).not.toHaveBeenCalled();
  });
});

describe("feedback validation", () => {
  const check = (values: object) =>
    feedbackSchema.safeParse({
      status: "consistent",
      clinicalLabel: "",
      comments: "",
      ...values,
    }).success;
  it("follows the limits of the server", () => {
    expect(check({ comments: "x".repeat(5000) })).toBe(true);
    expect(check({ comments: "x".repeat(5001) })).toBe(false);
    expect(check({ comments: "One\n\ttwo — تجربہ 🫀" })).toBe(true);
    expect(check({ comments: "a\u0007b" })).toBe(false);
    expect(check({ comments: "a\u0085b" })).toBe(false);
    expect(check({ comments: "a\ud800b" })).toBe(false);
    expect(check({ status: undefined })).toBe(false);
    expect(check({ status: "agree" })).toBe(false);
    expect(check({ clinicalLabel: "other" })).toBe(false);
  });
});

describe("feedback form", () => {
  it("shows the analysis, selects nothing and asks for a status", async () => {
    show();
    await screen.findByText("Submit clinical feedback");
    expect(screen.getByText(`Analysis ${analysisId}`)).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: "View this result" })
        .getAttribute("href"),
    ).toContain(analysisId);
    expect(
      screen.getAllByRole<HTMLInputElement>("radio").some((x) => x.checked),
    ).toBe(false);
    fireEvent.click(button("Save feedback"));
    await screen.findByRole("alert");
    expect(put).not.toHaveBeenCalled();
  });

  it.each([
    [/^Consistent/, "consistent"],
    [/^Inconsistent/, "inconsistent"],
    [/further review/, "needs_review"],
  ])("sends %s for the analysis on screen", async (name, status) => {
    show();
    await screen.findByText("Submit clinical feedback");
    fireEvent.click(radio(name));
    fireEvent.click(button("Save feedback"));
    await screen.findByRole("button", { name: "Edit feedback" });
    expect(lastSent()).toEqual(sent({ status: status as never }));
    expect(toast.success).toHaveBeenCalledTimes(1);
  });

  it("shows saved values, updates against that version and clears on purpose", async () => {
    server = context(record());
    show();
    await screen.findByText("Update your feedback");
    expect(radio(/^Inconsistent/).checked).toBe(true);
    expect(comments().value).toBe("Saved words");
    write("  \n ");
    fireEvent.click(button("Update feedback"));
    await screen.findByText("No comments");
    expect(lastSent()).toEqual(
      sent({
        status: "inconsistent",
        clinicalLabel: "non_chd",
        expectedUpdatedAt: at(1),
      }),
    );
    fireEvent.click(button("Edit feedback"));
    write("Again");
    fireEvent.click(button("Update feedback"));
    await screen.findByText("Again");
    expect(lastSent().expectedUpdatedAt).toBe(at(5));
  });

  it("sends once for two fast clicks", async () => {
    show();
    await screen.findByText("Submit clinical feedback");
    fireEvent.click(radio(/^Consistent/));
    const save = button("Save feedback");
    fireEvent.click(save);
    fireEvent.click(save);
    await screen.findByRole("button", { name: "Edit feedback" });
    expect(put).toHaveBeenCalledTimes(1);
  });

  it("keeps too long text and does not send it", async () => {
    show();
    await screen.findByText("Submit clinical feedback");
    fireEvent.click(radio(/^Consistent/));
    write("x".repeat(5001));
    fireEvent.click(button("Save feedback"));
    await screen.findByText(/5000 characters or fewer/);
    expect(comments().value).toHaveLength(5001);
    expect(put).not.toHaveBeenCalled();
  });

  it.each([400, 403, 404, 422, 429])(
    "keeps the text after a %i and allows a new try",
    async (status) => {
      put.mockRejectedValueOnce(http(status));
      show();
      await screen.findByText("Submit clinical feedback");
      fireEvent.click(radio(/^Consistent/));
      write("Typed");
      fireEvent.click(button("Save feedback"));
      await screen.findByRole("alert");
      expect(comments().value).toBe("Typed");
      expect(put).toHaveBeenCalledTimes(1);
      await waitFor(() =>
        expect(button("Save feedback")).toHaveProperty("disabled", false),
      );
      fireEvent.click(button("Save feedback"));
      await screen.findByRole("button", { name: "Edit feedback" });
    },
  );
});

describe("uncertain and refused saves", () => {
  const typeAndSave = async () => {
    show();
    await screen.findByText(/clinical feedback$|Update your feedback/, {
      selector: "h2",
    });
    fireEvent.click(radio(/^Consistent/));
    write("Typed");
    fireEvent.click(button(/^(Save|Update) feedback$/));
  };

  it.each([network(), http(500), http(503)])(
    "confirms a save whose reply was lost (%s)",
    async (failure) => {
      put.mockImplementation(async (_url, body) => {
        store(body as SubmitFeedbackInput);
        throw failure;
      });
      await typeAndSave();
      await screen.findByRole("button", { name: "Edit feedback" });
      expect(put).toHaveBeenCalledTimes(1);
    },
  );

  it("says that nothing was saved and never sends again by itself", async () => {
    put.mockRejectedValueOnce(network());
    await typeAndSave();
    await screen.findByText(/was not saved/);
    expect(comments().value).toBe("Typed");
    expect(put).toHaveBeenCalledTimes(1);
  });

  it("only looks the save up while the outcome is unknown", async () => {
    put.mockImplementation(async (_url, body) => {
      store(body as SubmitFeedbackInput);
      throw network();
    });
    show();
    await screen.findByText("Submit clinical feedback");
    get.mockRejectedValueOnce(network());
    fireEvent.click(radio(/^Consistent/));
    write("Typed");
    fireEvent.click(button("Save feedback"));
    await screen.findByText(/outcome is unknown/);
    expect(comments().value).toBe("Typed");
    await refresh(); // the page finds the save itself; it is not someone else's change
    expect(screen.queryByText(/changed somewhere else/)).toBeNull();
    fireEvent.click(button("Check whether it was saved"));
    await screen.findByRole("button", { name: "Edit feedback" });
    expect(put).toHaveBeenCalledTimes(1);
  });

  it("does not overwrite a change made somewhere else", async () => {
    server = context(record());
    put.mockImplementationOnce(async () => {
      server = context(record({ comments: "Other tab", updatedAt: at(3) }));
      throw http(409);
    });
    await typeAndSave();
    await screen.findByText(/changed somewhere else/);
    expect(comments().value).toBe("Typed");
    expect(button("Update feedback")).toHaveProperty("disabled", true);
    fireEvent.click(button("Keep my changes"));
    fireEvent.click(button("Update feedback"));
    await screen.findByRole("button", { name: "Edit feedback" });
    expect(lastSent()).toMatchObject({
      comments: "Typed",
      expectedUpdatedAt: at(3),
    });
  });

  it("can take the version from somewhere else", async () => {
    server = context(record());
    show();
    await screen.findByText("Update your feedback");
    write("Typed");
    server = context(record({ comments: "Other tab", updatedAt: at(3) }));
    await refresh();
    expect(comments().value).toBe("Typed");
    fireEvent.click(button("Use the saved version"));
    await waitFor(() => expect(comments().value).toBe("Other tab"));
    expect(put).not.toHaveBeenCalled();
  });

  it("never moves text to a newer analysis", async () => {
    search = `analysis=${analysisId}`;
    put.mockImplementationOnce(async () => {
      server = context(null, {
        analysisId: uid(7),
        predictionLabel: "Non-CHD",
      });
      throw http(409);
    });
    await typeAndSave();
    await screen.findByText(/newer analysis of this case has finished/);
    expect(comments().value).toBe("Typed");
    expect(screen.getByText(`Analysis ${analysisId}`)).toBeTruthy();
    expect(button("Save feedback")).toHaveProperty("disabled", true);
    fireEvent.submit(comments().closest("form")!);
    await act(() => Promise.resolve());
    expect(put).toHaveBeenCalledTimes(1);
    fireEvent.click(button("Review the newer analysis"));
    await screen.findByText("Feedback is closed for this analysis");
  });

  it("explains a refusal that is not a newer version", async () => {
    put.mockRejectedValueOnce(http(409));
    await typeAndSave();
    await screen.findByText(/does not accept feedback at the moment/);
    expect(comments().value).toBe("Typed");
  });

  it("drops the reply when the account changes", async () => {
    let answer = () => {};
    put.mockImplementation(
      (_url, body) =>
        new Promise((resolve) => {
          answer = () => resolve(reply(store(body as SubmitFeedbackInput)));
        }),
    );
    const account = new AbortController();
    vi.spyOn(doctorSession(client), "accountSignal", "get").mockReturnValue(
      account.signal,
    );
    await typeAndSave();
    await waitFor(() => expect(put).toHaveBeenCalled());
    expect(put.mock.calls[0]![2]).toMatchObject({ signal: account.signal });
    const cached = vi.spyOn(client, "setQueryData");
    await act(async () => {
      account.abort();
      answer();
      await new Promise((done) => setTimeout(done, 10));
    });
    expect(toast.success).not.toHaveBeenCalled();
    expect(cached).not.toHaveBeenCalled();
    expect(get).toHaveBeenCalledTimes(1);
  });
});

describe("feedback page", () => {
  it("does not open another analysis from an older result", async () => {
    search = `analysis=${uid(6)}`;
    show();
    await screen.findByText("Feedback is closed for this analysis");
    expect(screen.queryByRole("radio")).toBeNull();
    expect(
      screen
        .getByRole("link", { name: "Back to the result" })
        .getAttribute("href"),
    ).toContain(uid(6));
  });

  it("explains a case without a completed analysis", async () => {
    get.mockRejectedValue(http(404));
    show();
    await screen.findByText("Feedback is not available yet");
  });

  it("offers a new try when feedback cannot be read", async () => {
    get.mockRejectedValueOnce(http(503));
    show();
    await screen.findByText("Feedback could not be loaded");
    fireEvent.click(button(/again/i));
    await screen.findByText("Submit clinical feedback");
  });

  it("shows archived feedback as read-only", async () => {
    caseState.status = "archived";
    server = context(record());
    show();
    await screen.findByText("Saved words");
    expect(screen.getByText(/feedback is read-only/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /feedback/i })).toBeNull();
    expect(screen.queryByRole("radio")).toBeNull();
  });

  it("says when an archived case has no feedback", async () => {
    caseState.status = "archived";
    show();
    await screen.findByText("No feedback was recorded for this analysis.");
  });

  it("keeps typed text through a refresh, and stores nothing in the browser", async () => {
    show();
    await screen.findByText("Submit clinical feedback");
    write("Typed");
    await refresh();
    expect(comments().value).toBe("Typed");
    get.mockRejectedValueOnce(http(503));
    await refresh();
    expect(comments().value).toBe("Typed");
    expect(localStorage.length + sessionStorage.length).toBe(0);
  });
});
