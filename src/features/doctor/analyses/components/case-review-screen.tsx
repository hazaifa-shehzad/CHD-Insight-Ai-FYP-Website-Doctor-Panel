import { AnalysisReadinessCard } from "@/features/analyses/components/analysis-readiness-card";
import { ClinicalDataReview } from "@/features/analyses/components/clinical-data-review";
import { ImageReview } from "@/features/analyses/components/image-review";
import { CLINICAL_FIELD_SCHEMA } from "@/features/clinical-data/constants/clinical-fields.constants";
import { getNumberIssue } from "@/features/clinical-data/utils/number-limits";
import type { AnalysisReadiness } from "@/features/analyses/types/analysis.types";
import type { AnalysisEligibilityConfirmation } from "@/features/analyses/components/analysis-confirmation-dialog";

/** Cases saved before the limits were enforced can still hold a wrong number. */
function getLimitIssues(readiness: AnalysisReadiness): string[] {
  return readiness.clinical.fields.flatMap(({ id, value }) => {
    const field = CLINICAL_FIELD_SCHEMA.find(({ key }) => key === id);
    const number = Number(value);
    // Empty fields arrive as "Not recorded". They are optional, so they are fine.
    const issue =
      field && Number.isFinite(number) && getNumberIssue(field, number);
    return issue ? [issue] : [];
  });
}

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
  const limitIssues = getLimitIssues(readiness);

  return (
    <div className="space-y-6">
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <ClinicalDataReview
          clinical={readiness.clinical}
          editHref={clinicalEditHref}
        />
        <ImageReview images={readiness.images} editHref={imagesEditHref} />
      </div>
      <AnalysisReadinessCard
        readiness={{
          ...readiness,
          // File names are long codes, so name images as the cards above do.
          ready: readiness.ready && limitIssues.length === 0,
          blockers: [...limitIssues, ...readiness.blockers].map((blocker) =>
            readiness.images.images.reduce(
              (text, image, index) =>
                text.replace(image.filename, `Image ${index + 1}`),
              blocker,
            ),
          ),
          // Keep the same edit links as the cards above, so the steps stay visible.
          items: readiness.items.map((item) => ({
            ...item,
            ...(item.id === "clinical-data" && limitIssues.length > 0
              ? {
                  status: "INCOMPLETE" as const,
                  description: "Some values are outside the allowed limits.",
                }
              : {}),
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
