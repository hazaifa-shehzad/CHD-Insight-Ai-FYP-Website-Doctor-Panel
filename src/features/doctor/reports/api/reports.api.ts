import axios from "axios";

import { filterAndSortReports } from "../utils/report.utils";
import type {
  DownloadedReport,
  GenerateReportInput,
  RegenerateReportInput,
  Report,
  ReportFilters,
  ReportsResponse,
} from "../types/report.types";

const reportsClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1",
  timeout: 20_000,
  withCredentials: true,
  headers: { Accept: "application/json" },
});
const mockMode =
  !process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_USE_MOCK_API === "true";

const isNetworkUnavailable = (error: unknown) =>
  axios.isAxiosError(error) && !error.response;

async function withFallback<T>(
  request: () => Promise<T>,
  fallback: () => Promise<T> | T,
): Promise<T> {
  if (mockMode) return fallback();
  try {
    return await request();
  } catch (error) {
    if (!isNetworkUnavailable(error)) throw error;
    return fallback();
  }
}

function createReport(
  reportId: string,
  caseReference: string,
  analysisId: string,
  result: "CHD" | "NON_CHD",
  reportVersion: number,
  generatedAt: string,
): Report {
  const modelVersion = "fusion-v2.4.1";
  return {
    id: reportId,
    reportId,
    caseId: `case-${caseReference.toLowerCase()}`,
    caseReference,
    analysisId,
    title: `CHD decision-support report · ${caseReference}`,
    status: "GENERATED",
    result,
    confidence: result === "CHD" ? 0.87 : 0.91,
    reportVersion,
    generatedAt,
    updatedAt: generatedAt,
    generatedBy: "Dr. Clinical User",
    modelVersion,
    caseSummary: {
      caseId: `case-${caseReference.toLowerCase()}`,
      caseReference,
      analysisId,
      analysisDate: generatedAt,
      studyDate: generatedAt.slice(0, 10),
      ultrasoundView: "Validated prenatal echocardiography frames",
      referringClinician: "Authorized referring clinician",
      facility: "CHD Insight AI clinical workspace",
      doctorInformation: "Generated for the authenticated clinical user",
    },
    clinicalSummary: {
      gestationalAge: "24 weeks",
      maternalAge: "29 years",
      fetalHeartRate: "142 bpm",
      familyHistory: "No known family history recorded",
      relevantNotes: ["Clinical inputs were validated before analysis."],
    },
    predictionSummary: {
      label: result === "CHD" ? "CHD" : "Non-CHD",
      confidence: result === "CHD" ? 0.87 : 0.91,
      recommendedAction:
        "Review the complete evidence and explanation with a qualified clinician.",
    },
    explainabilitySummary: {
      primaryImageRegion:
        "Model attention was reviewed on the submitted cardiac view.",
      primaryClinicalFeature:
        "Gestational and fetal measurements contributed to fusion.",
      narrative:
        "Explainability describes model behavior and is not a diagnostic finding.",
    },
    modelInformation: {
      modelName: "CHD Insight multimodal classifier",
      modelVersion,
      imageModel: "Prenatal ultrasound encoder",
      clinicalModel: "Structured clinical encoder",
      fusionMethod: "Calibrated multimodal fusion",
      generatedAt,
    },
    disclaimer:
      "This report provides clinical decision support only. It does not replace professional diagnosis, clinical judgment, or appropriate follow-up.",
  };
}

let mockReports: Report[] = [
  createReport(
    "RPT-260071",
    "CHD-260071",
    "ANL-94021",
    "CHD",
    2,
    "2026-07-23T09:30:00.000Z",
  ),
  createReport(
    "RPT-260055",
    "CHD-260055",
    "ANL-93982",
    "NON_CHD",
    1,
    "2026-07-18T13:10:00.000Z",
  ),
  createReport(
    "RPT-260041",
    "CHD-260041",
    "ANL-93844",
    "CHD",
    1,
    "2026-07-12T08:45:00.000Z",
  ),
];

function listMock(filters: ReportFilters): ReportsResponse {
  const filtered = filterAndSortReports(mockReports, filters);
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / filters.pageSize));
  const page = Math.min(filters.page, totalPages);
  const start = (page - 1) * filters.pageSize;
  return {
    items: filtered.slice(start, start + filters.pageSize),
    total,
    page,
    pageSize: filters.pageSize,
    totalPages,
    modelVersions: [
      ...new Set(mockReports.map((report) => report.modelVersion)),
    ],
  };
}

function createMockPdf(report: Report): Blob {
  const text = `${report.reportId} ${report.caseReference} ${report.result} v${report.reportVersion}`;
  const body = `BT /F1 12 Tf 72 720 Td (${text.replace(/[()]/g, "")}) Tj ET`;
  const pdf = `%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n4 0 obj<</Length ${body.length}>>stream\n${body}\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF`;
  return new Blob([pdf], { type: "application/pdf" });
}

export const reportsApi = {
  list(filters: ReportFilters): Promise<ReportsResponse> {
    return withFallback(
      async () => {
        const response = await reportsClient.get<ReportsResponse>("/reports", {
          params: filters,
        });
        return response.data;
      },
      () => listMock(filters),
    );
  },

  getById(reportId: string): Promise<Report> {
    return withFallback(
      async () => {
        const response = await reportsClient.get<Report>(
          `/reports/${encodeURIComponent(reportId)}`,
        );
        return response.data;
      },
      () => {
        const report = mockReports.find((item) => item.reportId === reportId);
        if (!report) throw new Error("The requested report was not found.");
        return report;
      },
    );
  },

  generate(input: GenerateReportInput): Promise<Report> {
    return withFallback(
      async () => {
        const response = await reportsClient.post<Report>("/reports", input);
        return response.data;
      },
      () => {
        if (!input.analysisId.trim()) {
          throw new Error("A completed analysis is required.");
        }
        const existing = mockReports.find(
          (report) => report.analysisId === input.analysisId,
        );
        if (existing) return existing;
        const suffix = input.analysisId
          .replace(/\W/g, "")
          .slice(-6)
          .toUpperCase();
        const report = createReport(
          `RPT-${suffix}`,
          `CHD-${suffix}`,
          input.analysisId,
          "CHD",
          1,
          new Date().toISOString(),
        );
        mockReports = [report, ...mockReports];
        return report;
      },
    );
  },

  regenerate(input: RegenerateReportInput): Promise<Report> {
    return withFallback(
      async () => {
        const response = await reportsClient.post<Report>(
          `/reports/${encodeURIComponent(input.reportId)}/regenerate`,
          { reason: input.reason },
        );
        return response.data;
      },
      () => {
        const source = mockReports.find(
          (item) => item.reportId === input.reportId,
        );
        if (!source) throw new Error("The original report was not found.");
        const report = {
          ...source,
          id: `${source.reportId}-V${source.reportVersion + 1}`,
          reportId: `${source.reportId}-V${source.reportVersion + 1}`,
          reportVersion: source.reportVersion + 1,
          generatedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        mockReports = [report, ...mockReports];
        return report;
      },
    );
  },

  download(reportId: string): Promise<DownloadedReport> {
    return withFallback(
      async () => {
        const response = await reportsClient.get<Blob>(
          `/reports/${encodeURIComponent(reportId)}/download`,
          { responseType: "blob" },
        );
        const disposition = response.headers["content-disposition"];
        const match =
          typeof disposition === "string"
            ? disposition.match(/filename="?([^";]+)"?/i)
            : null;
        return {
          blob: response.data,
          filename: match?.[1] ?? `${reportId}.pdf`,
        };
      },
      () => {
        const report = mockReports.find((item) => item.reportId === reportId);
        if (!report || report.status !== "GENERATED") {
          throw new Error("The report is not ready to download.");
        }
        return {
          blob: createMockPdf(report),
          filename: `CHD-Report-${report.caseReference}-V${report.reportVersion}.pdf`,
        };
      },
    );
  },
};
