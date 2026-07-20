import { RoutedReportDetailsScreen } from "@/components/routing/doctor-screen-adapters";

export default async function ReportDetailsPage({ params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  return <RoutedReportDetailsScreen reportId={reportId} />;
}
