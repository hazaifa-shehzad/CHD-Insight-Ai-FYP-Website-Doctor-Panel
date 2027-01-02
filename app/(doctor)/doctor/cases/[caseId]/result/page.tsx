import { CaseResultScreen } from "@/features/doctor/results/components/case-result-screen";

export default async function CaseResultPage({
  params,
}: {
  params: Promise<{ caseId: string }>;
}) {
  const { caseId } = await params;
  return <CaseResultScreen key={caseId} caseId={caseId} />;
}
