"use client";

import { useRouter } from "next/navigation";

import { ClinicalDataScreen } from "@/features/doctor/clinical-data/components/clinical-data-screen";
import { ExplainabilityScreen } from "@/features/doctor/explainability/components/explainability-screen";
import { ReportDetailsScreen } from "@/features/doctor/reports/components/report-details-screen";
import { UltrasoundImagesScreen } from "@/features/doctor/ultrasound-images/components/ultrasound-images-screen";

export function RoutedClinicalDataScreen({ caseId }: { caseId: string }) {
  const router = useRouter();
  return (
    <ClinicalDataScreen
      caseId={caseId}
      onCompleted={() =>
        router.push(`/doctor/cases/${encodeURIComponent(caseId)}/uploads`)
      }
    />
  );
}

export function RoutedUltrasoundImagesScreen({ caseId }: { caseId: string }) {
  const router = useRouter();
  return (
    <UltrasoundImagesScreen
      caseId={caseId}
      onContinue={() =>
        router.push(`/doctor/cases/${encodeURIComponent(caseId)}/review`)
      }
    />
  );
}

export function RoutedExplainabilityScreen({
  analysisId,
}: {
  analysisId: string;
}) {
  const router = useRouter();
  return (
    <ExplainabilityScreen
      analysisId={analysisId}
      onBack={() => router.back()}
    />
  );
}

export function RoutedReportDetailsScreen({ reportId }: { reportId: string }) {
  const router = useRouter();
  return (
    <ReportDetailsScreen
      reportId={reportId}
      onBack={() => router.push("/doctor/reports")}
    />
  );
}
