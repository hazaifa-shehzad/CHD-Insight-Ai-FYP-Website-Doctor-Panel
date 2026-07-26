import axios from "axios";
import { analysesApi } from "@/features/analyses/api/analyses.api";
import { casesApi } from "@/features/cases/api/cases.api";
import { getDoctorProfile } from "@/features/doctor/profile/api/profile.api";
import { resultsApi } from "@/features/results/api/results.api";
import { RESULT_DISCLAIMER } from "@/features/results/constants/result.constants";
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

const generatedReports = new Map<string, Report>();

const isNetworkUnavailable = (error: unknown) =>
  axios.isAxiosError(error) && !error.response;

async function withFallback<T>(
  request: () => Promise<T>,
  fallback: () => Promise<T>,
): Promise<T> {
  if (mockMode) return fallback();
  try {
    return await request();
  } catch (error) {
    if (!isNetworkUnavailable(error)) throw error;
    return fallback();
  }
}

const createReportId = (analysisId: string, version: number) =>
  `RPT-${analysisId
    .replace(/[^a-z0-9]/gi, "")
    .slice(-8)
    .toUpperCase()}-V${version}`;

async function createReportFromAnalysis(
  analysisId: string,
  reportVersion: number,
  generatedAt = new Date().toISOString(),
): Promise<Report> {
  const analysis = await analysesApi.getAnalysis(analysisId);
  if (analysis.status !== "COMPLETED" || !analysis.completedAt) {
    throw new Error("Reports can only be generated from a completed analysis.");
  }

  const snapshot = analysis.inputSnapshot;
  if (
    !snapshot ||
    Object.keys(snapshot.clinicalValues).length === 0 ||
    snapshot.ultrasoundImageIds.length === 0
  ) {
    throw new Error(
      "The completed analysis does not have the required immutable clinical and ultrasound snapshot.",
    );
  }

  const [clinicalCase, result, profileResponse] = await Promise.all([
    casesApi.getCase(analysis.caseId),
    resultsApi.getResult(analysis.id),
    getDoctorProfile(),
  ]);
  if (result.prediction !== "CHD" && result.prediction !== "NON_CHD") {
    throw new Error("The analysis does not have a finalized binary result.");
  }

  const authorizedDoctor = `${profileResponse.profile.firstName} ${profileResponse.profile.lastName}`;
  const reportId = createReportId(analysis.id, reportVersion);
  return {
    id: reportId,
    reportId,
    caseId: clinicalCase.id,
    caseReference: clinicalCase.caseReference,
    caseStatus: clinicalCase.status,
    analysisId: analysis.id,
    analysisVersion: analysis.version ?? 1,
    status: "GENERATED",
    result: result.prediction,
    modelVersion: result.model.version,
    reportVersion,
    generatedAt,
    generatedBy: authorizedDoctor,
    isDemonstration: result.isDemonstration === true,
    caseSummary: {
      caseId: clinicalCase.id,
      caseReference: clinicalCase.caseReference,
      analysisId: analysis.id,
      analysisVersion: analysis.version ?? 1,
      analysisCompletedAt: analysis.completedAt,
      studyDate: clinicalCase.studyDate,
      referringClinician: clinicalCase.referringClinician,
      facility: clinicalCase.facility,
      authorizedDoctor,
    },
    clinicalSummary: {
      snapshotId: snapshot.id,
      values: { ...snapshot.clinicalValues },
      imageIds: [...snapshot.ultrasoundImageIds],
    },
    predictionSummary: {
      label: result.prediction === "CHD" ? "CHD" : "Non-CHD",
      confidence: result.confidence,
      recommendedAction:
        "Review this decision-support output together with the complete clinical assessment.",
    },
    explainabilitySummary: { narrative: result.explanationSummary },
    modelInformation: {
      modelName: result.model.name,
      modelVersion: result.model.version,
      clinicalPreprocessingVersion: result.model.preprocessingVersion,
      imagePreprocessingVersion: snapshot.imagePreprocessingVersion,
      reportVersion,
      generatedAt,
    },
    disclaimer: RESULT_DISCLAIMER,
  };
}

async function listMock(filters: ReportFilters): Promise<ReportsResponse> {
  const reports = [...generatedReports.values()];
  const items = filterAndSortReports(reports, filters);
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / filters.pageSize));
  const page = Math.min(filters.page, totalPages);
  return {
    items: items.slice((page - 1) * filters.pageSize, page * filters.pageSize),
    total,
    page,
    pageSize: filters.pageSize,
    totalPages,
    modelVersions: [...new Set(reports.map((report) => report.modelVersion))],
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
      async () =>
        (
          await reportsClient.get<ReportsResponse>("/reports", {
            params: filters,
          })
        ).data,
      () => listMock(filters),
    );
  },

  getById(reportId: string): Promise<Report> {
    return withFallback(
      async () =>
        (
          await reportsClient.get<Report>(
            `/reports/${encodeURIComponent(reportId)}`,
          )
        ).data,
      async () => {
        const report = generatedReports.get(reportId);
        if (!report) throw new Error("The requested report was not found.");
        return report;
      },
    );
  },

  generate(input: GenerateReportInput): Promise<Report> {
    return withFallback(
      async () => (await reportsClient.post<Report>("/reports", input)).data,
      async () => {
        const existing = [...generatedReports.values()].find(
          (report) => report.analysisId === input.analysisId,
        );
        if (existing) return existing;
        const report = await createReportFromAnalysis(input.analysisId, 1);
        generatedReports.set(report.reportId, report);
        return report;
      },
    );
  },

  regenerate(input: RegenerateReportInput): Promise<Report> {
    return withFallback(
      async () =>
        (
          await reportsClient.post<Report>(
            `/reports/${encodeURIComponent(input.reportId)}/regenerate`,
            { reason: input.reason },
          )
        ).data,
      async () => {
        const source = generatedReports.get(input.reportId);
        if (!source) throw new Error("The original report was not found.");
        const report = await createReportFromAnalysis(
          source.analysisId,
          source.reportVersion + 1,
        );
        generatedReports.set(report.reportId, report);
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
        return { blob: response.data, filename: `${reportId}.pdf` };
      },
      async () => {
        const report = generatedReports.get(reportId);
        if (!report) throw new Error("The report is not ready to download.");
        return {
          blob: createMockPdf(report),
          filename: `CHD-Report-${report.caseReference}-V${report.reportVersion}.pdf`,
        };
      },
    );
  },
};
