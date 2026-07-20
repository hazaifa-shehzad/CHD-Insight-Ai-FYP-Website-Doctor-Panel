import { CaseDetailsScreen } from "@/features/doctor/cases/components/case-details-screen";

export default async function CaseDetailsPage({ params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params;
  return <CaseDetailsScreen caseId={caseId} />;
}
