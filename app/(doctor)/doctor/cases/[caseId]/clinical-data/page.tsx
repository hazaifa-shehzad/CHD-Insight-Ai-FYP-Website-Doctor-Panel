import { RoutedClinicalDataScreen } from "@/components/routing/doctor-screen-adapters";

export default async function ClinicalDataPage({ params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params;
  return <RoutedClinicalDataScreen caseId={caseId} />;
}
