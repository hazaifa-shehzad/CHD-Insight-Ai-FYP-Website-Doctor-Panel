import { FeedbackScreen } from "@/features/doctor/feedback/components/feedback-screen";
import { CaseCompletedTab } from "@/features/doctor/cases/components/case-completed-tab";

export default async function FeedbackPage({ params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params;
  return (
    <CaseCompletedTab
      caseId={caseId}
      emptyTitle="Feedback is not available"
      emptyDescription="Clinical feedback can be recorded after the case has a finalized analysis result."
    >
      <FeedbackScreen caseId={caseId} />
    </CaseCompletedTab>
  );
}
