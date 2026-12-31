import axios from "axios";
import { z } from "zod";

import { checkResponse } from "@/lib/api-response";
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

const listItemSchema = z.object({
  id: z.string().min(1),
  reportId: z.string().min(1),
  caseId: z.string().min(1),
  analysisId: z.string().min(1),
  status: z.enum(["PROCESSING", "GENERATED", "FAILED"]),
  result: z.enum(["CHD", "NON_CHD"]),
  // A report marked as a demonstration must never be shown as a patient report.
  isDemonstration: z.literal(false).optional(),
});

const reportsSchema = z.object({
  items: z.array(listItemSchema),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
  totalPages: z.number(),
  modelVersions: z.array(z.string()),
});

const reportSchema = listItemSchema.extend({
  caseSummary: z.object({}),
  clinicalSummary: z.object({ values: z.object({}) }),
  predictionSummary: z.object({ label: z.enum(["CHD", "Non-CHD"]) }),
  explainabilitySummary: z.object({}),
  modelInformation: z.object({}),
  disclaimer: z.string().min(1),
}).refine(
  ({ result, predictionSummary }) =>
    (result === "CHD") === (predictionSummary.label === "CHD"),
);

const readReport = (payload: unknown): Report =>
  checkResponse<Report>(
    payload,
    reportSchema,
    "The server did not return a valid report.",
  );

const reportPath = (reportId: string) =>
  `/reports/${encodeURIComponent(reportId)}`;

export const reportsApi = {
  async list(filters: ReportFilters): Promise<ReportsResponse> {
    const response = await reportsClient.get<unknown>("/reports", {
      params: filters,
    });
    return checkResponse<ReportsResponse>(
      response.data,
      reportsSchema,
      "The server did not return a valid report list.",
    );
  },

  async getById(reportId: string): Promise<Report> {
    const response = await reportsClient.get<unknown>(reportPath(reportId));
    return readReport(response.data);
  },

  async generate(input: GenerateReportInput): Promise<Report> {
    const response = await reportsClient.post<unknown>("/reports", input);
    return readReport(response.data);
  },

  async regenerate(input: RegenerateReportInput): Promise<Report> {
    const response = await reportsClient.post<unknown>(
      `${reportPath(input.reportId)}/regenerate`,
      { reason: input.reason },
    );
    return readReport(response.data);
  },

  /** The PDF is made and stored by the server. It is never built in the browser. */
  async download(reportId: string): Promise<DownloadedReport> {
    const response = await reportsClient.get<Blob>(
      `${reportPath(reportId)}/download`,
      { responseType: "blob" },
    );
    const blob = response.data;
    if (!blob.size || !blob.type.startsWith("application/pdf")) {
      throw new Error("The server did not return a report PDF.");
    }
    return { blob, filename: `${reportId}.pdf` };
  },
};
