// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { CaseAnalysisScreen } from "@/features/doctor/cases/components/case-analysis-screen";
import type { Analysis } from "./types/analysis.types";

const state = vi.hoisted(() => ({
  status: "completed",
  rows: [] as unknown[],
}));
const query = (data: unknown) => ({ data, isPending: false, isError: false });
vi.mock("@/features/cases/hooks/use-case", () => ({
  useCase: () => query({ status: state.status }),
}));
vi.mock("@/features/analyses/hooks/use-latest-completed-analysis", () => ({
  useCaseAnalyses: () => query(state.rows),
}));
vi.mock("@/features/analyses/components/analysis-processing-screen", () => ({
  AnalysisProcessingScreen: ({ analysisId }: { analysisId: string }) => (
    <p>Latest {analysisId}</p>
  ),
}));

const row = (version: number, status: Analysis["status"]) => ({
  id: `a${version}`,
  version,
  status,
  createdAt: "2026-01-01T00:00:00+00:00",
});
const links = () =>
  screen.queryAllByRole("link").map((link) => link.getAttribute("href"));
afterEach(cleanup);

it.each(["completed", "archived"])(
  "lets the doctor open every attempt of a case that is %s",
  (status) => {
    state.status = status;
    state.rows = [row(3, "COMPLETED"), row(2, "CANCELLED"), row(1, "FAILED")];
    render(<CaseAnalysisScreen caseId="c1" />);
    expect(links()).toEqual([
      "/doctor/analyses/a3/results",
      "/doctor/analyses/a2/processing",
      "/doctor/analyses/a1/processing",
    ]);
    for (const text of ["3: Completed", "2: Cancelled", "1: Failed"])
      expect(screen.getByText(`Attempt ${text}`)).toBeTruthy();
  },
);

it("does not repeat a single attempt that the page already shows", () => {
  state.status = "completed";
  state.rows = [row(1, "COMPLETED")];
  render(<CaseAnalysisScreen caseId="c1" />);
  expect(screen.getByText("Latest a1")).toBeTruthy();
  expect(links()).toEqual([]);
});
