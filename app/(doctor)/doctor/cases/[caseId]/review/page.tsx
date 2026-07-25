import { AnalysisScreen } from "@/features/doctor/analyses/components/analysis-screen";

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ caseId: string }>;
}) {
  const { caseId } = await params;
  const base = `/doctor/cases/${encodeURIComponent(caseId)}`;
  return (
    <AnalysisScreen
      caseId={caseId}
      clinicalEditHref={`${base}/clinical-data`}
      imagesEditHref={`${base}/uploads`}
    />
  );
}
