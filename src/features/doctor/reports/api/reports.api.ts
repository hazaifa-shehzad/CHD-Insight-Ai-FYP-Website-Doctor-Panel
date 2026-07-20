import axios, { type AxiosInstance } from "axios";

import { createMockReport, MOCK_REPORTS } from "../constants/report.constants";
import type {
  DownloadedReport,
  GenerateReportInput,
  RegenerateReportInput,
  Report,
  ReportFilters,
  ReportsResponse,
} from "../types/report.types";
import {
  cloneReport,
  filterAndSortReports,
  formatReportProbability,
} from "../utils/report.utils";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
const USE_MOCK_API = !API_BASE_URL;

const reportsClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL ?? "/api",
  timeout: 20_000,
  headers: {
    Accept: "application/json",
  },
});

let mockReports = MOCK_REPORTS.map(cloneReport);

const wait = (milliseconds: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });

const createMockDownload = (report: Report): DownloadedReport => {
  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>${report.title}</title></head>
<body style="font-family:Arial,sans-serif;max-width:800px;margin:40px auto;line-height:1.6;color:#17242a">
  <h1>${report.title}</h1>
  <p><strong>Patient reference:</strong> ${report.patientReference}</p>
  <p><strong>Generated:</strong> ${new Date(report.generatedAt).toLocaleString()}</p>
  <hr>
  <h2>Prediction summary</h2>
  <p><strong>${report.predictionLabel}</strong> (${formatReportProbability(report.probability)})</p>
  <p>${report.predictionSummary.recommendedAction}</p>
  <h2>Explainability summary</h2>
  <p>${report.explainabilitySummary.narrative}</p>
  <h2>Clinical notes</h2>
  <ul>${report.clinicalSummary.relevantNotes.map((note) => `<li>${note}</li>`).join("")}</ul>
  <hr>
  <p><small>${report.disclaimer}</small></p>
</body>
</html>`;

  return {
    blob: new Blob([html], { type: "text/html;charset=utf-8" }),
    filename: `${report.caseId}-clinical-report.html`,
  };
};

export const reportsApi = {
  async list(filters: ReportFilters): Promise<ReportsResponse> {
    if (USE_MOCK_API) {
      await wait(400);
      const items = filterAndSortReports(mockReports, filters);
      return { items, total: items.length };
    }

    const response = await reportsClient.get<ReportsResponse>("/reports", {
      params: filters,
    });
    return response.data;
  },

  async getById(reportId: string): Promise<Report> {
    if (USE_MOCK_API) {
      await wait(350);
      const report = mockReports.find((item) => item.id === reportId);
      if (!report) {
        throw new Error("Report not found");
      }
      return cloneReport(report);
    }

    const response = await reportsClient.get<Report>(
      `/reports/${encodeURIComponent(reportId)}`,
    );
    return response.data;
  },

  async generate(input: GenerateReportInput): Promise<Report> {
    if (USE_MOCK_API) {
      await wait(1_000);
      const generatedAt = new Date().toISOString();
      const id = `report-${Date.now()}`;
      const report = createMockReport(id, input.caseId, generatedAt);
      mockReports = [report, ...mockReports];
      return cloneReport(report);
    }

    const response = await reportsClient.post<Report>("/reports", input);
    return response.data;
  },

  async regenerate(input: RegenerateReportInput): Promise<Report> {
    if (USE_MOCK_API) {
      await wait(900);
      const reportIndex = mockReports.findIndex(
        (item) => item.id === input.reportId,
      );
      if (reportIndex < 0) {
        throw new Error("Report not found");
      }

      const current = mockReports[reportIndex];
      if (!current) {
        throw new Error("Report not found");
      }

      const generatedAt = new Date().toISOString();
      const regenerated: Report = {
        ...current,
        status: "ready",
        generatedAt,
        updatedAt: generatedAt,
        modelInformation: {
          ...current.modelInformation,
          generatedAt,
        },
      };
      mockReports = mockReports.map((report, index) =>
        index === reportIndex ? regenerated : report,
      );
      return cloneReport(regenerated);
    }

    const response = await reportsClient.post<Report>(
      `/reports/${encodeURIComponent(input.reportId)}/regenerate`,
      { reason: input.reason },
    );
    return response.data;
  },

  async download(reportId: string): Promise<DownloadedReport> {
    if (USE_MOCK_API) {
      await wait(500);
      const report = mockReports.find((item) => item.id === reportId);
      if (!report) {
        throw new Error("Report not found");
      }
      return createMockDownload(report);
    }

    const response = await reportsClient.get<Blob>(
      `/reports/${encodeURIComponent(reportId)}/download`,
      { responseType: "blob" },
    );
    const disposition = response.headers["content-disposition"];
    const filenameMatch =
      typeof disposition === "string"
        ? disposition.match(/filename="?([^";]+)"?/i)
        : null;

    return {
      blob: response.data,
      filename: filenameMatch?.[1] ?? `${reportId}.pdf`,
    };
  },
};
