import { Suspense } from "react";

import { HistoryScreen } from "@/features/doctor/history/components/history-screen";
import { HistoryTableSkeleton } from "@/features/doctor/history/components/history-table-skeleton";

export default function HistoryPage() {
  return (
    <Suspense fallback={<HistoryTableSkeleton />}>
      <HistoryScreen />
    </Suspense>
  );
}
