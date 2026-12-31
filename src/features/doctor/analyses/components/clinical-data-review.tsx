import Link from "next/link";
import { buttonStyles } from "@/components/ui/button-styles";
import type {
  ClinicalReviewField,
  ClinicalReviewSummary,
} from "@/features/analyses/types/analysis.types";
import { CLINICAL_SECTIONS } from "@/features/clinical-data/constants/clinical-sections.constants";
import { formatClinicalValue } from "@/features/clinical-data/utils/clinical-display.utils";

interface ClinicalDataReviewProps {
  clinical: ClinicalReviewSummary;
  editHref?: string;
}

const NOT_RECORDED = formatClinicalValue(undefined);
const MISSING = formatClinicalValue(undefined, true);

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

/** The fields under the same headings as the form, plus any it doesn't know. */
function groupFields(fields: ClinicalReviewField[]) {
  const known = new Set<string>(CLINICAL_SECTIONS.map(({ id }) => id));
  return [
    ...CLINICAL_SECTIONS.map(({ id, title }) => ({
      id: id as string,
      title,
      fields: fields.filter((field) => field.category === id),
    })),
    {
      id: "other",
      title: "Other details",
      fields: fields.filter((field) => !known.has(field.category ?? "")),
    },
  ].filter((group) => group.fields.length > 0);
}

export function ClinicalDataReview({
  clinical,
  editHref,
}: ClinicalDataReviewProps) {
  const groups = groupFields(clinical.fields);
  const isEmpty = (group: (typeof groups)[number]) =>
    group.fields.every(({ value }) => value === NOT_RECORDED);
  const emptyGroups = groups.filter(isEmpty);
  const missing = clinical.requiredFields - clinical.completedFields;

  return (
    <section
      className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-7"
      aria-labelledby="clinical-review-title"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="clinical-review-title"
            className="text-xl font-semibold text-foreground"
          >
            Clinical data
          </h2>
          <p className="mt-1 text-[0.9375rem] leading-6 text-muted-foreground">
            {missing > 0
              ? `${missing} required ${missing === 1 ? "field is" : "fields are"} missing.`
              : "All required fields are filled."}{" "}
            Last saved {formatDate(clinical.lastUpdatedAt)}.
          </p>
        </div>
        {editHref ? (
          <Link
            href={editHref}
            aria-label="Edit clinical data"
            className={`${buttonStyles.secondary} shrink-0`}
          >
            Edit
          </Link>
        ) : null}
      </div>

      {clinical.fields.length > 0 ? (
        <div className="mt-5 divide-y divide-border border-t border-border">
          {groups.filter((group) => !isEmpty(group)).map((group) => {
            const shown = group.fields.filter(
              ({ value }) => value !== NOT_RECORDED,
            );
            const empty = group.fields.filter(
              ({ value }) => value === NOT_RECORDED,
            );

            return (
              <div key={group.id} className="py-5 last:pb-0">
                <h3 className="font-semibold text-foreground">{group.title}</h3>
                  <dl className="mt-3 grid gap-x-10 gap-y-2.5 sm:grid-cols-2">
                    {shown.map((field) => (
                      <div
                        key={field.id}
                        className={
                          field.value.length > 40
                            ? "sm:col-span-2"
                            : "flex items-baseline justify-between gap-4"
                        }
                      >
                        <dt className="text-[0.9375rem] leading-6 text-muted-foreground">
                          {field.label}
                        </dt>
                        <dd
                          className={`text-[0.9375rem] font-semibold leading-6 wrap-anywhere ${
                            field.value === MISSING
                              ? "text-destructive"
                              : "text-foreground"
                          } ${field.value.length > 40 ? "" : "text-right"}`}
                        >
                          {field.value === MISSING ? "Missing" : field.value}
                          {field.unit && field.value !== MISSING
                            ? ` ${field.unit}`
                            : null}
                        </dd>
                      </div>
                    ))}
                  </dl>
                {empty.length > 0 ? (
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    Not recorded:{" "}
                    {empty.map(({ label }) => label).join(", ")}
                  </p>
                ) : null}
              </div>
            );
          })}
          {emptyGroups.length > 0 ? (
            <div className="py-5 last:pb-0">
              <h3 className="font-semibold text-foreground">
                Sections with nothing recorded
              </h3>
              <p className="mt-1 text-[0.9375rem] leading-6 text-muted-foreground">
                {emptyGroups.map(({ title }) => title).join(", ")}
              </p>
            </div>
          ) : null}
        </div>
      ) : (
        <p className="mt-5 border-t border-border pt-5 text-[0.9375rem] text-muted-foreground">
          No clinical data has been saved yet.
        </p>
      )}
    </section>
  );
}
