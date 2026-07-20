import { ResultScreen } from "@/features/doctor/results/components/result-screen";

export default async function CaseResultPage({ params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params;
  return <ResultScreen analysisId={caseId} caseHref={`/doctor/cases/${encodeURIComponent(caseId)}`} />;
}
