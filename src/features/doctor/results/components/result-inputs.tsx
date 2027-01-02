"use client";

import type { Analysis } from "@/features/analyses/types/analysis.types";
import { CLINICAL_FIELD_SCHEMA } from "@/features/clinical-data/constants/clinical-fields.constants";
import type { ClinicalDataValues } from "@/features/clinical-data/types/clinical-data.types";
import { formatSavedField } from "@/features/clinical-data/utils/clinical-display.utils";
import { formatResultDate } from "@/features/results/utils/result.utils";
import { StoredImagePreview } from "@/features/ultrasound-images/components/ultrasound-image-preview";
import { getViewLabel } from "@/features/ultrasound-images/constants/upload.constants";
import { useUltrasoundImages } from "@/features/ultrasound-images/hooks/use-ultrasound-images";
import { ResultDisclosure } from "./result-disclosure";

interface ResultInputsProps {
  caseId: string;
  inputs: NonNullable<Analysis["inputSnapshot"]>;
}

/** What the analysis used. It comes from the saved record, not from the case as it is now. */
export function ResultInputs({ caseId, inputs }: ResultInputsProps) {
  const values = inputs.clinicalValues as ClinicalDataValues;
  const recorded = CLINICAL_FIELD_SCHEMA.filter(
    ({ key }) => formatSavedField(values, key) !== "Not recorded",
  );
  const count = inputs.ultrasoundImageIds.length;

  return (
    <ResultDisclosure
      title="Data used for this result"
      note={`${count} ultrasound image${count === 1 ? "" : "s"} and ${recorded.length} clinical field${recorded.length === 1 ? "" : "s"}`}
    >
      <p className="text-[0.9375rem] leading-6 text-muted-foreground">
        Saved on {formatResultDate(inputs.capturedAt)}, when the analysis was
        requested. Later changes to the case are not shown here.
      </p>
      <h3 className="mt-5 font-semibold text-foreground">Clinical data</h3>
      {recorded.length > 0 ? (
        <dl className="mt-3 grid gap-x-12 gap-y-3 md:grid-cols-2">
          {recorded.map(({ key, label }) => (
            <div key={key} className="min-w-0">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="text-[0.9375rem] font-semibold leading-6 text-foreground wrap-anywhere">
                {formatSavedField(values, key)}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-2 text-muted-foreground">
          No clinical values were recorded.
        </p>
      )}
      <h3 className="mt-6 font-semibold text-foreground">Ultrasound images</h3>
      <UsedImages caseId={caseId} ids={inputs.ultrasoundImageIds} />
    </ResultDisclosure>
  );
}

/**
 * An image never changes under the same id, so a match is the image that was used.
 * An image that has left the case is named as unavailable and never replaced.
 */
function UsedImages({
  caseId,
  ids,
}: {
  caseId: string;
  ids: readonly string[];
}) {
  const query = useUltrasoundImages(caseId);
  return (
    <ul className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {ids.map((id, index) => {
        const image = query.data?.find((item) => item.id === id);
        return (
          <li key={id}>
            {image ? (
              <StoredImagePreview
                image={image}
                alt={`Image ${index + 1}, ${getViewLabel(image.cardiacView)}`}
                className="aspect-[4/3] rounded-lg"
              />
            ) : (
              <p className="grid aspect-[4/3] place-items-center rounded-lg border border-dashed border-border p-3 text-center text-sm text-muted-foreground">
                {query.isPending
                  ? "Loading…"
                  : query.isError
                    ? "Could not be loaded"
                    : "No longer available to view"}
              </p>
            )}
            <p className="mt-1.5 text-sm text-muted-foreground">
              Image {index + 1}
              {image ? `: ${getViewLabel(image.cardiacView)}` : ""}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
