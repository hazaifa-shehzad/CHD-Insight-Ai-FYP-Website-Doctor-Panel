import { CaseResultScreen } from "@/features/doctor/results/components/case-result-screen";
import { CaseCompletedTab } from "@/features/doctor/cases/components/case-completed-tab";

export default async function CaseResultPage({ params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params;
  return (
    <CaseCompletedTab
      caseId={caseId}
      emptyTitle="No finalized result"
      emptyDescription="A result becomes available after this case completes analysis."
    >
      <CaseResultScreen caseId={caseId} />
    </CaseCompletedTab>
  );
}
