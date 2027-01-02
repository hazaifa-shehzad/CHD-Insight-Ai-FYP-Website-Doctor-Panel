import { PREDICTION_LABELS } from "@/features/results/constants/result.constants";
import type { AnalysisResult } from "@/features/results/types/result.types";
import {
  formatDuration,
  formatResultDate,
} from "@/features/results/utils/result.utils";
import { ResultDisclosure } from "./result-disclosure";

/** The records needed to trace a result. Closed, as few doctors need them. */
export function ResultTechnicalDetails({
  result,
  version,
}: {
  result: AnalysisResult;
  version: number;
}) {
  const { analysis, model } = result;
  const rows: Array<[string, string]> = [
    ["Model", model.name],
    ["Model version", model.version],
    ["Data preparation version", model.preprocessingVersion],
    [
      "Possible outputs",
      model.supportedClasses
        .map((label) => PREDICTION_LABELS[label])
        .join(", "),
    ],
    ["Exact model output score", String(result.predictionScore)],
    ["Attempt", String(version)],
    ["Requested", formatResultDate(analysis.requestedAt)],
    ["Processing time", formatDuration(analysis.durationMs)],
    ["Analysis ID", result.analysisId],
    ["Input record ID", analysis.inputSnapshotId],
  ];

  return (
    <ResultDisclosure
      title="Technical details"
      note="Model version, processing time and record IDs"
    >
      <dl className="grid gap-x-12 gap-y-3 md:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-[0.9375rem] font-semibold leading-6 text-foreground wrap-anywhere">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      {model.evaluationNote ? (
        <p className="mt-4 text-[0.9375rem] leading-6 text-muted-foreground">
          {model.evaluationNote}
        </p>
      ) : null}
    </ResultDisclosure>
  );
}
