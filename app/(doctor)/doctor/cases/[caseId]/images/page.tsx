import { RoutedUltrasoundImagesScreen } from "@/components/routing/doctor-screen-adapters";

export default async function UltrasoundImagesPage({ params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params;
  return <RoutedUltrasoundImagesScreen caseId={caseId} />;
}
