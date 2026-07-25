import { UploadsScreen } from "@/features/doctor/case-files/components/uploads-screen";

export default async function UploadsPage({
  params,
  searchParams,
}: {
  params: Promise<{ caseId: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { caseId } = await params;
  const { tab } = await searchParams;
  return (
    <UploadsScreen
      caseId={caseId}
      initialTab={tab === "documents" ? "documents" : "images"}
    />
  );
}
