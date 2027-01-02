import { redirect } from "next/navigation";

/** The model has no verified explanation yet, so old links open the result. */
export default async function CaseExplainabilityPage({
  params,
}: {
  params: Promise<{ caseId: string }>;
}) {
  const { caseId } = await params;
  redirect(`/doctor/cases/${encodeURIComponent(caseId)}/result`);
}
