import type {
  Report,
  ReportDateRange,
  ReportFilters,
  ReportListItem,
  ReportStatus,
} from "../types/report.types";

export const formatReportDate = (isoDate: string): string =>
  new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(isoDate));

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
    GENERATED:
      "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    PROCESSING:
      "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    FAILED: "border-destructive/20 bg-destructive/10 text-destructive",
  };

  return classes[status];
};

const getDateRangeStart = (dateRange: ReportDateRange): number | null => {
  if (dateRange === "all") {
    return null;
  }

  const days = Number.parseInt(dateRange, 10);
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.getTime();
};

export const filterAndSortReports = (
  reports: Report[],
  filters: ReportFilters,
): ReportListItem[] => {
  const query = filters.search.trim().toLowerCase();
  const startTime = getDateRangeStart(filters.dateRange);

  const filtered = reports.filter((report) => {
    const matchesSearch =
      query.length === 0 ||
      report.reportId.toLowerCase().includes(query) ||
      report.caseReference.toLowerCase().includes(query);
    const matchesStatus =
      filters.status === "all" || report.status === filters.status;
    const matchesDate =
      startTime === null || new Date(report.generatedAt).getTime() >= startTime;
    const matchesResult =
      filters.result === "all" || report.result === filters.result;
    const matchesModel =
      filters.modelVersion === "all" ||
      report.modelVersion === filters.modelVersion;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesDate &&
      matchesResult &&
      matchesModel
    );
  });

  return filtered
    .sort((first, second) => {
      if (filters.sort === "case-asc") {
        return first.caseId.localeCompare(second.caseId);
      }

      const firstTime = new Date(first.generatedAt).getTime();
      const secondTime = new Date(second.generatedAt).getTime();
      return filters.sort === "oldest"
        ? firstTime - secondTime
        : secondTime - firstTime;
    })
    .map((report) => ({
      id: report.id,
      reportId: report.reportId,
      caseId: report.caseId,
      caseReference: report.caseReference,
      analysisId: report.analysisId,
      title: report.title,
      status: report.status,
      result: report.result,
      confidence: report.confidence,
      generatedAt: report.generatedAt,
      updatedAt: report.updatedAt,
      generatedBy: report.generatedBy,
      modelVersion: report.modelVersion,
      reportVersion: report.reportVersion,
    }));
};

export const cloneReport = (report: Report): Report => ({
  ...report,
  caseSummary: { ...report.caseSummary },
  clinicalSummary: {
    ...report.clinicalSummary,
    relevantNotes: [...report.clinicalSummary.relevantNotes],
  },
  predictionSummary: { ...report.predictionSummary },
  explainabilitySummary: { ...report.explainabilitySummary },
  modelInformation: { ...report.modelInformation },
});
