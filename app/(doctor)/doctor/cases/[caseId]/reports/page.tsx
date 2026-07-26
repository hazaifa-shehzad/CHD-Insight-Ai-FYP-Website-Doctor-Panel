import { ReportsScreen } from "@/features/doctor/reports/components/reports-screen";

export default async function CaseReportsPage({
  params,
}: {
  params: Promise<{ caseId: string }>;
}) {
  const { caseId } = await params;
  return <ReportsScreen caseId={caseId} defaultSearch={caseId} />;
}
