import { CaseAnalysisScreen } from "@/features/doctor/cases/components/case-analysis-screen";

export default async function AnalysisPage({
  params,
}: {
  params: Promise<{ caseId: string }>;
}) {
  const { caseId } = await params;
  return <CaseAnalysisScreen key={caseId} caseId={caseId} />;
}
