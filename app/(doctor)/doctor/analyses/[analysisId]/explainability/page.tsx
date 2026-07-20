import { RoutedExplainabilityScreen } from "@/components/routing/doctor-screen-adapters";

export default async function ExplainabilityPage({ params }: { params: Promise<{ analysisId: string }> }) {
  const { analysisId } = await params;
  return <RoutedExplainabilityScreen analysisId={analysisId} />;
}
