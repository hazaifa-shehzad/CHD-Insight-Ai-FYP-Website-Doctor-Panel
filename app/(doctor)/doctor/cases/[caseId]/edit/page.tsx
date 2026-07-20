import { CaseDetailsScreen } from "@/features/doctor/cases/components/case-details-screen";

export default async function EditCasePage({ params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params;
  return <CaseDetailsScreen caseId={caseId} initialMode="edit" />;
}
