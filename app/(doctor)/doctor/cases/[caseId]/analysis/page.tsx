import { AnalysisScreen } from "@/features/doctor/analyses/components/analysis-screen";

export default async function AnalysisPage({ params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params;
  return <AnalysisScreen caseId={caseId} />;
}
