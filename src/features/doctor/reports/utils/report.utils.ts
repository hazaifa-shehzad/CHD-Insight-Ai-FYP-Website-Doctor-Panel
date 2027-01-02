import { uncertainWrite } from "@/features/cases/utils/case-errors";
import { ApiError } from "@/lib/api-error";
import {
  DEFAULT_REPORT_FILTERS,
  REPORT_DATE_RANGE_OPTIONS,
  REPORT_SORT_OPTIONS,
  REPORT_STATUS_OPTIONS,
} from "../constants/report.constants";
import type { ReportFilters, ReportStatus } from "../types/report.types";

export const getReportHref = (reportId: string) =>
  `/doctor/reports/${encodeURIComponent(reportId)}`;

export const formatReportDate = (isoDate: string | null): string =>
  isoDate
    ? new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(isoDate))
    : "Not generated yet";

export const formatReportStudyDate = (date: string): string =>
  new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));

export const getReportStatusLabel = (status: ReportStatus): string => {
  const labels: Record<ReportStatus, string> = {
    GENERATED: "Generated",
    PROCESSING: "Processing",
    FAILED: "Failed",
  };

  return labels[status];
};

export const getReportStatusClassName = (status: ReportStatus): string => {
  const classes: Record<ReportStatus, string> = {
    GENERATED: "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 ",
    PROCESSING: "border-amber-500/20 bg-amber-500/10 text-amber-700 ",
    FAILED: "border-destructive/20 bg-destructive/10 text-destructive",
  };

  return classes[status];
};

const filterNames = [
  "search",
  "status",
  "dateRange",
  "result",
  "modelVersion",
  "sort",
  "page",
] as const;

/** Reads the list filters from the address. Anything unknown becomes the default. */
export function readReportFilters(params: URLSearchParams): ReportFilters {
  const defaults = DEFAULT_REPORT_FILTERS;
  const pick = <T extends string>(
    name: string,
    options: ReadonlyArray<{ value: T }>,
    fallback: T,
  ) =>
    options.find(({ value }) => value === params.get(name))?.value ?? fallback;
  const page = Number(params.get("page"));
  return {
    search: (params.get("search") ?? "").trim().slice(0, 200),
    status: pick("status", REPORT_STATUS_OPTIONS, defaults.status),
    dateRange: pick("dateRange", REPORT_DATE_RANGE_OPTIONS, defaults.dateRange),
    result: pick(
      "result",
      [{ value: "CHD" }, { value: "NON_CHD" }],
      defaults.result,
    ),
    modelVersion: (params.get("modelVersion") || defaults.modelVersion).slice(
      0,
      100,
    ),
    sort: pick("sort", REPORT_SORT_OPTIONS, defaults.sort),
    page: Number.isInteger(page) && page > 0 && page <= 1_000 ? page : 1,
    pageSize: defaults.pageSize,
  };
}

/** The address query for these filters, with a leading "?" when it is not empty. */
export function writeReportFilters(
  filters: ReportFilters,
  current = new URLSearchParams(),
): string {
  const params = new URLSearchParams(current);
  for (const name of filterNames) {
    if (filters[name] === DEFAULT_REPORT_FILTERS[name]) params.delete(name);
    else params.set(name, String(filters[name]));
  }
  const query = params.toString();
  return query && `?${query}`;
}

const unavailable =
  "This report does not exist, or you do not have access to it.";

export function reportWriteError(error: unknown): string {
  if (uncertainWrite(error)) return "No report was saved. You can try again.";
  if (error instanceof ApiError) {
    if (error.status === 403 || error.status === 404) return unavailable;
    if (error.status === 409)
      return "A report can only be made from a completed analysis. Refresh the page and check the analysis.";
    return error.message;
  }
  return "The request could not be completed.";
}

export function reportDownloadError(error: unknown): string {
  if (!(error instanceof ApiError))
    return "The request could not be completed.";
  if (error.kind === "invalid")
    return "The server did not send a complete PDF, so nothing was saved.";
  if (error.status === 403 || error.status === 404) return unavailable;
  if ((error.status ?? 0) >= 500)
    return "The stored PDF is unavailable. Try again. If this continues, open the report and regenerate it.";
  return error.message;
}
