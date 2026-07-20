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

export const formatReportProbability = (probability: number): string =>
  new Intl.NumberFormat("en", {
    style: "percent",
    maximumFractionDigits: 0,
  }).format(probability);

export const getReportStatusLabel = (status: ReportStatus): string => {
  const labels: Record<ReportStatus, string> = {
    ready: "Ready",
    generating: "Generating",
    failed: "Failed",
  };

  return labels[status];
};

export const getReportStatusClassName = (status: ReportStatus): string => {
  const classes: Record<ReportStatus, string> = {
    ready:
      "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    generating:
      "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    failed: "border-destructive/20 bg-destructive/10 text-destructive",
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
      report.caseId.toLowerCase().includes(query) ||
      report.patientReference.toLowerCase().includes(query) ||
      report.title.toLowerCase().includes(query);
    const matchesStatus =
      filters.status === "all" || report.status === filters.status;
    const matchesDate =
      startTime === null || new Date(report.generatedAt).getTime() >= startTime;

    return matchesSearch && matchesStatus && matchesDate;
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
    .map(
      ({
        caseSummary,
        clinicalSummary,
        predictionSummary,
        explainabilitySummary,
        modelInformation,
        disclaimer,
        ...item
      }) => item,
    );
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
