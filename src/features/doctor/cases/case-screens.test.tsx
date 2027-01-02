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
import { afterEach, expect, it, vi } from "vitest";
import { doctorSession } from "@/auth/doctor-session";
import { WorkspaceVisible } from "@/auth/components/doctor-access-gate";
import { ApiError } from "@/lib/api-error";
import { casesApi } from "./api/cases.api";
import { ArchiveCaseDialog } from "./components/archive-case-dialog";
import { CaseBoundary } from "./components/case-boundary";
import { CaseDetailsScreen } from "./components/case-details-screen";
import { CasesScreen } from "./components/cases-screen";
import { NewCaseScreen } from "./components/new-case-screen";
import {
  CASE_QUERY_KEYS as keys,
  CASE_ROUTES,
  DEFAULT_CASE_QUERY,
} from "./constants/case.constants";
import type { ClinicalCase } from "./types/case.types";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: push }),
  usePathname: () => "/doctor/cases",
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/features/doctor/profile/hooks/use-doctor-profile", () => ({
  useDoctorProfile: () => ({ data: undefined }),
}));

const id = "10000000-0000-4000-8000-000000000001";
const draft: ClinicalCase = {
  id,
  caseReference: "CHD-TEST",
  studyDate: "2024-02-29",
  referringClinician: "A",
  facility: "B",
  priority: "routine",
  status: "draft",
  imageCount: 0,
  createdAt: "2026-02-28T01:00:00Z",
  updatedAt: "2026-02-28T01:00:00Z",
  timeline: [],
};
const empty = { items: [], total: 0, page: 1, pageSize: 10, totalPages: 0 };
const listKey = keys.list(DEFAULT_CASE_QUERY);
let client = new QueryClient();
function show(element: React.ReactNode) {
  return render(
    <QueryClientProvider client={client}>{element}</QueryClientProvider>,
  );
}
afterEach(() => {
  cleanup();
  client.clear();
  client = new QueryClient();
  vi.restoreAllMocks();
  push.mockReset();
});

function fillNewCase() {
  show(<NewCaseScreen />);
  fireEvent.change(document.querySelector("#facility")!, {
    target: { value: "B" },
  });
  fireEvent.change(document.querySelector("#referringClinician")!, {
    target: { value: "A" },
  });
  return screen.getByText("Save draft");
}

it.each(["Save draft", "Create and continue"])(
  "locks duplicate %s and opens the returned case",
  async (label) => {
    const create = vi.spyOn(casesApi, "createCase").mockResolvedValue(draft);
    client.setQueryData(listKey, empty);
    fillNewCase();
    const button = screen.getByText(label);
    fireEvent.click(button);
    fireEvent.click(button);
    await waitFor(() =>
      expect(push).toHaveBeenCalledWith(
        label === "Save draft"
          ? CASE_ROUTES.details(id)
          : CASE_ROUTES.workflow.clinicalData(id),
      ),
    );
    expect(create).toHaveBeenCalledTimes(1);
    expect(client.getQueryData(keys.detail(id))).toEqual(draft);
    expect(client.getQueryState(listKey)?.isInvalidated).toBe(true);
  },
);

it("keeps rejected form values and does not navigate", async () => {
  vi.spyOn(casesApi, "createCase").mockRejectedValue(
    new ApiError("http", "Review the form.", 422),
  );
  fireEvent.click(fillNewCase());
  await screen.findByRole("alert");
  expect(screen.getByDisplayValue("B")).toBeTruthy();
  expect(push).not.toHaveBeenCalled();
});

it("reconciles a timeout by reading the list without replay or a false success", async () => {
  const create = vi
    .spyOn(casesApi, "createCase")
    .mockRejectedValue(new ApiError("timeout", "Timeout"));
  const list = vi.spyOn(casesApi, "getCases").mockResolvedValue(empty);
  fireEvent.click(fillNewCase());
  await screen.findByText(/could not be confirmed/);
  fireEvent.click(screen.getByText("Save draft"));
  expect(list).toHaveBeenCalledTimes(1);
  expect(create).toHaveBeenCalledTimes(1);
  expect(push).not.toHaveBeenCalled();
  expect(client.getQueryData(keys.detail(id))).toBeUndefined();
});

it("does not repopulate another account after a late write", async () => {
  let finish!: (value: ClinicalCase) => void;
  const create = vi.spyOn(casesApi, "createCase").mockImplementation(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  fireEvent.click(fillNewCase());
  await waitFor(() => expect(create).toHaveBeenCalledTimes(1));
  await act(async () => {
    doctorSession(client).passwordChanged();
    cleanup();
    finish(draft);
  });
  expect(client.getQueryData(keys.detail(id))).toBeUndefined();
  expect(push).not.toHaveBeenCalled();
});

it("keeps the reason in memory but unmounts the portal while access is checked", async () => {
  const element = (open: boolean) => (
    <QueryClientProvider client={client}>
      <WorkspaceVisible.Provider value={open}>
        <ArchiveCaseDialog clinicalCase={draft} onClose={vi.fn()} />
      </WorkspaceVisible.Provider>
    </QueryClientProvider>
  );
  const view = render(element(true));
  fireEvent.change(screen.getByRole("textbox"), {
    target: { value: "Pending reason" },
  });
  view.rerender(element(false));
  expect(screen.queryByDisplayValue("Pending reason")).toBeNull();
  expect(screen.queryByRole("dialog")).toBeNull();
  view.rerender(element(true));
  expect(await screen.findByDisplayValue("Pending reason")).toBeTruthy();
});

it.each([403, 404])(
  "does not mount dependent case content after %i",
  async (status) => {
    vi.spyOn(casesApi, "getCase").mockRejectedValue(
      new ApiError("http", "hidden", status),
    );
    show(<CaseBoundary caseId={id}>private tab</CaseBoundary>);
    await screen.findByText("Unable to load case");
    expect(screen.queryByText("private tab")).toBeNull();
    expect(screen.queryByText("hidden")).toBeNull();
  },
);

it("preserves edits across a failed reconciliation and checks the original version", async () => {
  client.setQueryData(keys.detail(id), draft);
  vi.spyOn(casesApi, "getCase")
    .mockRejectedValueOnce(new ApiError("network", "Offline"))
    .mockResolvedValue(draft);
  const update = vi
    .spyOn(casesApi, "updateCase")
    .mockRejectedValue(new ApiError("timeout", "Timeout"));
  show(
    <CaseBoundary caseId={id}>
      <CaseDetailsScreen caseId={id} initialMode="edit" />
    </CaseBoundary>,
  );
  fireEvent.change(screen.getByDisplayValue("B"), {
    target: { value: "Unsaved" },
  });
  fireEvent.click(screen.getByText("Save changes"));
  await screen.findByText("Unable to load case");
  fireEvent.click(screen.getByText("Try again"));
  await waitFor(() =>
    expect(screen.queryByText("Unable to load case")).toBeNull(),
  );
  expect(screen.getByDisplayValue("Unsaved")).toBeTruthy();
  expect(update).toHaveBeenCalledWith(
    id,
    expect.objectContaining({ facility: "Unsaved" }),
    draft.updatedAt,
  );
});

it("cancels superseded searches and distinguishes no matches from an empty list", async () => {
  let old: AbortSignal | undefined;
  const list = vi
    .spyOn(casesApi, "getCases")
    .mockImplementation(async (query, signal) => {
      if (query.search === "first") {
        old = signal;
        return new Promise(() => {});
      }
      return empty;
    });
  show(<CasesScreen />);
  await screen.findByText("No cases yet");
  const search = screen.getByRole("searchbox");
  fireEvent.change(search, { target: { value: "f" } });
  fireEvent.change(search, { target: { value: "first" } });
  await waitFor(() => expect(old).toBeDefined());
  fireEvent.change(search, { target: { value: "second" } });
  await screen.findByText("No matching cases");
  expect(old?.aborted).toBe(true);
  expect(list).toHaveBeenCalledTimes(3);
});

it("corrects an empty last page after a list change", async () => {
  const list = vi
    .spyOn(casesApi, "getCases")
    .mockResolvedValueOnce({
      ...empty,
      items: [draft],
      total: 11,
      totalPages: 2,
    })
    .mockResolvedValueOnce({ ...empty, page: 2, total: 10, totalPages: 1 })
    .mockResolvedValue({ ...empty, items: [draft], total: 10, totalPages: 1 });
  show(<CasesScreen />);
  fireEvent.click(await screen.findByLabelText("Next page"));
  await screen.findByText("1 / 1");
  expect(list.mock.calls.map(([q]) => q.page)).toEqual([1, 2, 1]);
});

it("offers retry on list failure instead of reporting an empty list", async () => {
  vi.spyOn(casesApi, "getCases").mockRejectedValue(
    new ApiError("network", "Offline"),
  );
  show(<CasesScreen />);
  await screen.findByText("Unable to load cases");
  expect(screen.queryByText("No cases yet")).toBeNull();
});
