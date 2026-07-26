import { AnalysisScreen } from "@/features/doctor/analyses/components/analysis-screen";
import { CASE_ROUTES } from "@/features/doctor/cases/constants/case.constants";

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ caseId: string }>;
}) {
  const { caseId } = await params;
  return (
    <AnalysisScreen
      caseId={caseId}
      clinicalEditHref={CASE_ROUTES.workflow.clinicalData(caseId)}
      imagesEditHref={CASE_ROUTES.workflow.uploads(caseId)}
    />
  );
}
