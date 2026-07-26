import { AnalysisScreen } from "@/features/doctor/analyses/components/analysis-screen";
import { CaseAnalysisScreen } from "@/features/doctor/cases/components/case-analysis-screen";
import { CASE_ROUTES } from "@/features/doctor/cases/constants/case.constants";

export default async function AnalysisPage({
  params,
  searchParams,
}: {
  params: Promise<{ caseId: string }>;
  searchParams: Promise<{ workflow?: string }>;
}) {
  const { caseId } = await params;
  const { workflow } = await searchParams;
  if (workflow !== "1") {
    return <CaseAnalysisScreen caseId={caseId} />;
  }
  return (
    <AnalysisScreen
      caseId={caseId}
      clinicalEditHref={CASE_ROUTES.workflow.clinicalData(caseId)}
      imagesEditHref={CASE_ROUTES.workflow.uploads(caseId)}
    />
  );
}
