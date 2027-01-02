import { Suspense } from "react";

import { ReportsSkeleton } from "@/features/doctor/reports/components/reports-skeleton";
import { ReportsScreen } from "@/features/doctor/reports/components/reports-screen";

export default function ReportsPage() {
  return (
    <Suspense fallback={<ReportsSkeleton />}>
      <ReportsScreen />
    </Suspense>
  );
}
