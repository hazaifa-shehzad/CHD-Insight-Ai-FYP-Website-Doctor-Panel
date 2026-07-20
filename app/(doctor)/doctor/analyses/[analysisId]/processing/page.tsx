import { AnalysisProcessingScreen } from "@/features/doctor/analyses/components/analysis-processing-screen";

export default async function AnalysisProcessingPage({ params }: { params: Promise<{ analysisId: string }> }) {
  const { analysisId } = await params;
  return <AnalysisProcessingScreen analysisId={analysisId} />;
}
