import { ReportsScreen } from "@/features/doctor/reports/components/reports-screen";

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  const { search } = await searchParams;
  return <ReportsScreen defaultSearch={search ?? ""} />;
}
