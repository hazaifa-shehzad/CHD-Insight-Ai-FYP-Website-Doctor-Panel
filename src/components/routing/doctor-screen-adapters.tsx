"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { CASE_ROUTES } from "@/features/cases/constants/case.constants";
import { ClinicalDataScreen } from "@/features/doctor/clinical-data/components/clinical-data-screen";
import { ExplainabilityScreen } from "@/features/doctor/explainability/components/explainability-screen";
import { ReportDetailsScreen } from "@/features/doctor/reports/components/report-details-screen";
import { UltrasoundImagesScreen } from "@/features/doctor/ultrasound-images/components/ultrasound-images-screen";

export function RoutedClinicalDataScreen({ caseId }: { caseId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isWorkflow = searchParams.get("workflow") === "1";
  return (
    <ClinicalDataScreen
      caseId={caseId}
      onCompleted={() =>
        router.replace(
          isWorkflow
            ? CASE_ROUTES.workflow.uploads(caseId)
            : `${CASE_ROUTES.details(caseId)}/uploads`,
        )
      }
    />
  );
}

export function RoutedUltrasoundImagesScreen({ caseId }: { caseId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isWorkflow = searchParams.get("workflow") === "1";
  return (
    <UltrasoundImagesScreen
      caseId={caseId}
      onContinue={() =>
        router.push(
          isWorkflow
            ? CASE_ROUTES.workflow.review(caseId)
            : `${CASE_ROUTES.details(caseId)}/review`,
        )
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
