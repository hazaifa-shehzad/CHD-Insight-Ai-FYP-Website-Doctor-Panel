"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { CasePageHeader } from "@/features/cases/components/case-page-header";
import { CASE_ROUTES } from "@/features/cases/constants/case.constants";
import { useCase } from "@/features/cases/hooks/use-case";
import { getCasePermissions } from "@/features/cases/utils/case-permissions";
import { ClinicalDataScreen } from "@/features/doctor/clinical-data/components/clinical-data-screen";
import { ExplainabilityScreen } from "@/features/doctor/explainability/components/explainability-screen";
import { ReportDetailsScreen } from "@/features/doctor/reports/components/report-details-screen";
import {
  getReportHref,
  readReportFilters,
  writeReportFilters,
} from "@/features/doctor/reports/utils/report.utils";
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
  const { data: clinicalCase } = useCase(caseId);
  const permissions = clinicalCase && getCasePermissions(clinicalCase);
  return (
    <div className="space-y-6">
      <CasePageHeader
        title="Ultrasound images"
        description="Add the ultrasound images for the AI analysis."
      />
      <UltrasoundImagesScreen
        caseId={caseId}
        readOnly={!permissions?.canChangeUltrasoundImages}
        statusMessage={permissions?.message}
        onContinue={() =>
          router.push(
            isWorkflow
              ? CASE_ROUTES.workflow.review(caseId)
              : `${CASE_ROUTES.details(caseId)}/review`,
          )
        }
      />
    </div>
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
  const params = new URLSearchParams(useSearchParams());
  const caseId = params.get("case");
  const query = caseId
    ? `?case=${encodeURIComponent(caseId)}`
    : writeReportFilters(readReportFilters(params));
  return (
    <ReportDetailsScreen
      reportId={reportId}
      onBack={() =>
        router.push(
          caseId
            ? `${CASE_ROUTES.details(caseId)}/reports`
            : `/doctor/reports${query}`,
        )
      }
      onOpenReport={(id) => router.push(getReportHref(id) + query)}
    />
  );
}
