import { AnalysisReadinessCard } from "@/features/analyses/components/analysis-readiness-card";
import { ClinicalDataReview } from "@/features/analyses/components/clinical-data-review";
import { ImageReview } from "@/features/analyses/components/image-review";
import type { AnalysisReadiness } from "@/features/analyses/types/analysis.types";
import type { AnalysisEligibilityConfirmation } from "@/features/analyses/components/analysis-confirmation-dialog";

interface CaseReviewScreenProps {
  readiness: AnalysisReadiness;
  onStartAnalysis: (confirmation: AnalysisEligibilityConfirmation) => Promise<void>;
  isStarting?: boolean;
  startErrorMessage?: string;
  clinicalEditHref?: string;
  imagesEditHref?: string;
}

export function CaseReviewScreen({
  readiness,
  onStartAnalysis,
  isStarting = false,
  startErrorMessage,
  clinicalEditHref,
  imagesEditHref,
}: CaseReviewScreenProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-2">
        <ClinicalDataReview
          clinical={readiness.clinical}
          editHref={clinicalEditHref}
        />
        <ImageReview images={readiness.images} editHref={imagesEditHref} />
      </div>
      <AnalysisReadinessCard
        readiness={readiness}
        onStart={onStartAnalysis}
        isStarting={isStarting}
        errorMessage={startErrorMessage}
      />
    </div>
  );
}
