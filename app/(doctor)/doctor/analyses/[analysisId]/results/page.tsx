import { ResultScreen } from "@/features/doctor/results/components/result-screen";

export default async function AnalysisResultsPage({ params }: { params: Promise<{ analysisId: string }> }) {
  const { analysisId } = await params;
  return <ResultScreen analysisId={analysisId} showSteps />;
}
