import { CasePageHeader } from "@/features/cases/components/case-page-header";
import type { AnalysisResult } from "@/features/results/types/result.types";
import { formatResultDate } from "@/features/results/utils/result.utils";

export function ResultHeader({ result }: { result: AnalysisResult }) {
  return (
    <CasePageHeader
      title="Analysis result"
      description={`Completed ${formatResultDate(result.analysis.completedAt)}.`}
      caseReference={result.caseReference}
    />
  );
}
