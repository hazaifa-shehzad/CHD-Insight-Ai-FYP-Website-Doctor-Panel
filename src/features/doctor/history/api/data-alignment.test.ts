import { describe, expect, it } from "vitest";

import { casesApi } from "@/features/cases/api/cases.api";
import { DEFAULT_CASE_QUERY } from "@/features/cases/constants/case.constants";
import { DEFAULT_REPORT_FILTERS } from "@/features/reports/constants/report.constants";
import { reportsApi } from "@/features/reports/api/reports.api";
import { getCaseHistory } from "./history.api";
import { DEFAULT_HISTORY_QUERY } from "../utils/history-query.utils";

describe("case-derived history and reports", () => {
  it("keeps history identity and status aligned with the Case module", async () => {
    const [cases, history] = await Promise.all([
      casesApi.getCases({
        ...DEFAULT_CASE_QUERY,
        pageSize: 50,
      }),
      getCaseHistory({
        ...DEFAULT_HISTORY_QUERY,
        pageSize: 50,
      }),
    ]);
    const casesById = new Map(cases.items.map((item) => [item.id, item]));

    expect(history.totalItems).toBe(cases.total);
    for (const item of history.items) {
      const clinicalCase = casesById.get(item.id);
      expect(clinicalCase).toBeDefined();
      expect(item.caseReference).toBe(clinicalCase?.caseReference);
      expect(item.status).toBe(clinicalCase?.status);
      expect(item.referringClinician).toBe(clinicalCase?.referringClinician);
      expect(item.facility).toBe(clinicalCase?.facility);
      if (item.status === "draft" || item.status === "ready_for_analysis") {
        expect(item.predictionResult).toBe("not_analysed");
      }
      if (item.status === "processing") {
        expect(item.predictionResult).toBe("in_progress");
      }
      if (item.status === "failed") {
        expect(item.predictionResult).toBe("analysis_failed");
      }
      if (item.status === "completed") {
        expect(["chd", "non_chd"]).toContain(item.predictionResult);
      }
    }
  });

  it("hydrates report case context from the Case module", async () => {
    const reports = await reportsApi.list({
      ...DEFAULT_REPORT_FILTERS,
      pageSize: 50,
    });

    for (const item of reports.items) {
      const clinicalCase = await casesApi.getCase(item.caseId);
      const report = await reportsApi.getById(item.id);
      expect(item.caseReference).toBe(clinicalCase.caseReference);
      expect(item.caseStatus).toBe(clinicalCase.status);
      expect(report.caseSummary.studyDate).toBe(clinicalCase.studyDate);
      expect(report.caseSummary.referringClinician).toBe(
        clinicalCase.referringClinician,
      );
      expect(report.caseSummary.facility).toBe(clinicalCase.facility);
    }
  });
});
