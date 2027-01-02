import type { Report } from "../types/report.types";
import { ReportCaseSummary } from "./report-case-summary";
import { ReportClinicalSummary } from "./report-clinical-summary";
import { ReportDisclaimer } from "./report-disclaimer";
import { ReportExplainabilitySummary } from "./report-explainability-summary";
import { ReportModelInformation } from "./report-model-information";
import { ReportPredictionSummary } from "./report-prediction-summary";

interface ReportPreviewProps {
  report: Report;
}

export function ReportPreview({ report }: ReportPreviewProps) {
  return (
    <article
      aria-label={`Report for ${report.caseReference}`}
      className="space-y-5"
    >
      <div className="grid gap-5 xl:grid-cols-2">
        <ReportPredictionSummary report={report} />
        <ReportCaseSummary data={report.caseSummary} />
      </div>
      <ReportClinicalSummary data={report.clinicalSummary} />
      <ReportExplainabilitySummary data={report.explainabilitySummary} />
      <ReportModelInformation data={report.modelInformation} />
      <ReportDisclaimer text={report.disclaimer} />
    </article>
  );
}
