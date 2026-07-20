import { FeedbackScreen } from "@/features/doctor/feedback/components/feedback-screen";

export default async function FeedbackPage({ params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params;
  return <FeedbackScreen caseId={caseId} />;
}
