import { AnalysisReadinessCard } from "@/features/analyses/components/analysis-readiness-card";
import { ClinicalDataReview } from "@/features/analyses/components/clinical-data-review";
import { ImageReview } from "@/features/analyses/components/image-review";
import type { AnalysisReadiness } from "@/features/analyses/types/analysis.types";
import type { AnalysisEligibilityConfirmation } from "@/features/analyses/components/analysis-confirmation-dialog";

interface CaseReviewScreenProps {
  readiness: AnalysisReadiness;
  onStartAnalysis: (
    confirmation: AnalysisEligibilityConfirmation,
  ) => Promise<void>;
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
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <ClinicalDataReview
          clinical={readiness.clinical}
          editHref={clinicalEditHref}
        />
        <ImageReview
          caseId={readiness.caseId}
          images={readiness.images}
          editHref={imagesEditHref}
        />
      </div>
      <AnalysisReadinessCard
        readiness={{
          ...readiness,
          // File names are long codes, so name images as the cards above do.
          blockers: readiness.blockers.map((blocker) =>
            readiness.images.images.reduce(
              (text, image, index) =>
                text.replace(image.filename, `Image ${index + 1}`),
              blocker,
            ),
          ),
          // Keep the same edit links as the cards above, so the steps stay visible.
          items: readiness.items.map((item) => ({
            ...item,
            actionHref:
              (item.id === "clinical-data" && clinicalEditHref) ||
              (item.id === "ultrasound-images" && imagesEditHref) ||
              item.actionHref,
          })),
        }}
        backHref={imagesEditHref}
        onStart={onStartAnalysis}
        isStarting={isStarting}
        errorMessage={startErrorMessage}
      />
    </div>
  );
}
