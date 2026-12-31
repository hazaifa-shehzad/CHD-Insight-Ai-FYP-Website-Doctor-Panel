import { RoutedCaseExplainabilityScreen } from "@/components/routing/doctor-screen-adapters";
import { CaseCompletedTab } from "@/features/doctor/cases/components/case-completed-tab";

export default async function CaseExplainabilityPage({
  params,
}: {
  params: Promise<{ caseId: string }>;
}) {
  const { caseId } = await params;
  return (
    <CaseCompletedTab
      caseId={caseId}
      emptyTitle="No explainability record"
      emptyDescription="Explainability becomes available with a completed analysis result."
    >
      <RoutedCaseExplainabilityScreen caseId={caseId} />
    </CaseCompletedTab>
  );
}
