import { z } from "zod";

import { downloadPrivateFile } from "@/features/doctor/case-files/utils/download-private-file";
import { apiClient } from "@/lib/api-client";
import { ApiError } from "@/lib/api-error";
import { checkResponse } from "@/lib/api-response";
import { DEFAULT_REPORT_FILTERS } from "../constants/report.constants";
import type {
  DownloadedReport,
  GenerateReportInput,
  RegenerateReportInput,
  Report,
  ReportFilters,
  ReportListItem,
  ReportsResponse,
} from "../types/report.types";

const text = z.string().min(1);
const version = z.number().int().positive();
const moment = z.iso.datetime({ offset: true });
const score = z.number().min(0).max(1);

const listItemSchema = z.object({
  id: z.uuid(),
  reportId: z.uuid(),
  caseId: z.uuid(),
  caseReference: text,
  caseStatus: text,
  analysisId: z.uuid(),
  analysisVersion: version,
  status: z.enum(["PROCESSING", "GENERATED", "FAILED"]),
  result: z.enum(["CHD", "NON_CHD"]),
  modelVersion: text,
  reportVersion: version,
  generatedAt: moment.nullable(),
  // A report marked as a demonstration must never be shown as a patient report.
  isDemonstration: z.literal(false).optional(),
});

const reportsSchema = z.object({
  items: z.array(listItemSchema),
  total: z.number().int().nonnegative(),
  page: version,
  pageSize: version,
  totalPages: z.number().int().nonnegative(),
  modelVersions: z.array(z.string()),
});

const reportSchema = listItemSchema
  .extend({
    status: z.literal("GENERATED"),
    generatedAt: moment,
    caseSummary: z.object({
      caseId: z.uuid(),
      caseReference: text,
      analysisId: z.uuid(),
      analysisVersion: version,
      analysisCompletedAt: moment,
      studyDate: z.iso.date(),
      referringClinician: z.string(),
      facility: z.string(),
      authorizedDoctor: z.string(),
    }),
    clinicalSummary: z.object({
      snapshotId: z.uuid(),
      values: z.record(z.string(), z.unknown()),
      imageIds: z.array(z.uuid()).min(1),
    }),
    predictionSummary: z.object({
      label: z.enum(["CHD", "Non-CHD"]),
      predictionScore: score,
      selectedThreshold: score,
      recommendedAction: text,
    }),
    explainabilitySummary: z.object({
      narrative: z.string().nullish(),
    }),
    modelInformation: z.object({
      modelName: text,
      modelVersion: text,
      clinicalPreprocessingVersion: text,
      imagePreprocessingVersion: z.string().nullish(),
      reportVersion: version,
      generatedAt: moment,
    }),
    disclaimer: z.string().trim().min(1),
  })
  // Every part must describe the same report. The class is checked, never worked out.
  .refine((report) => {
    const { caseSummary, predictionSummary: prediction } = report;
    const isChd = report.result === "CHD";
    return (
      report.id === report.reportId &&
      caseSummary.caseId === report.caseId &&
      caseSummary.caseReference === report.caseReference &&
      caseSummary.analysisId === report.analysisId &&
      caseSummary.analysisVersion === report.analysisVersion &&
      report.modelInformation.modelVersion === report.modelVersion &&
      report.modelInformation.reportVersion === report.reportVersion &&
      isChd === (prediction.label === "CHD") &&
      isChd === prediction.predictionScore >= prediction.selectedThreshold
    );
  });

const invalidReport = () =>
  new ApiError("invalid", "The server did not return a valid report.");

const readReport = (payload: unknown, matches: (r: Report) => boolean) => {
  const report = checkResponse<Report>(
    payload,
    reportSchema,
    invalidReport().message,
  );
  if (!matches(report)) throw invalidReport();
  return report;
};

const reportPath = (reportId: string) => `/reports/${z.uuid().parse(reportId)}`;

export const reportsApi = {
  async list(
    filters: ReportFilters,
    signal?: AbortSignal,
  ): Promise<ReportsResponse> {
    const response = await apiClient.get<unknown>("/reports", {
      params: filters,
      signal,
    });
    const page = checkResponse<ReportsResponse>(
      response.data,
      reportsSchema,
      "The server did not return a valid report list.",
    );
    const { caseId, analysisId } = filters;
    if (
      page.items.some(
        (item) =>
          (caseId && item.caseId !== caseId) ||
          (analysisId && item.analysisId !== analysisId),
      )
    )
      throw invalidReport();
    return page;
  },

  /** The newest finished report of exactly this analysis, or null when it has none. */
  async findLatest(
    analysisId: string,
    signal?: AbortSignal,
  ): Promise<ReportListItem | null> {
    const { items } = await reportsApi.list(
      {
        ...DEFAULT_REPORT_FILTERS,
        status: "GENERATED",
        analysisId: z.uuid().parse(analysisId),
        pageSize: 100,
      },
      signal,
    );
    return items.reduce<ReportListItem | null>(
      (latest, item) =>
        latest && latest.reportVersion > item.reportVersion ? latest : item,
      null,
    );
  },

  async getById(reportId: string, signal?: AbortSignal): Promise<Report> {
    const response = await apiClient.get<unknown>(reportPath(reportId), {
      signal,
    });
    return readReport(response.data, ({ id }) => id === reportId);
  },

  /** The server answers 201 for a new report and 200 for one that already exists. */
  async generate(
    { analysisId }: GenerateReportInput,
    signal?: AbortSignal,
  ): Promise<{ report: Report; reused: boolean }> {
    const response = await apiClient.post<unknown>(
      "/reports",
      { analysisId: z.uuid().parse(analysisId) },
      { signal },
    );
    if (response.status !== 200 && response.status !== 201)
      throw invalidReport();
    const report = readReport(
      response.data,
      (item) => item.analysisId === analysisId,
    );
    return { report, reused: response.status === 200 };
  },

  async regenerate(
    { reportId, analysisId, reason }: RegenerateReportInput,
    signal?: AbortSignal,
  ): Promise<Report> {
    const response = await apiClient.post<unknown>(
      `${reportPath(reportId)}/regenerate`,
      { reason },
      { signal },
    );
    return readReport(
      response.data,
      (item) => item.analysisId === analysisId && item.id !== reportId,
    );
  },

  /** The PDF is made and stored by the server. It is never built in the browser. */
  async download(
    reportId: string,
    signal?: AbortSignal,
  ): Promise<DownloadedReport> {
    const blob = await downloadPrivateFile(
      `${reportPath(reportId)}/download`,
      { mimeTypes: ["application/pdf"] },
      signal,
    );
    const start = await blob.slice(0, 5).text();
    const end = await blob.slice(-1024).text();
    if (start !== "%PDF-" || !end.trimEnd().endsWith("%%EOF"))
      throw new ApiError("invalid", "The file could not be verified.");
    return { blob, filename: `CHD-report-${reportId}.pdf` };
  },
};
