import { FiChevronDown } from "react-icons/fi";
import type { AnalysisResult } from "@/features/results/types/result.types";
import {
  formatDuration,
  formatResultDate,
} from "@/features/results/utils/result.utils";

/** The records needed to trace a result. Closed, as few doctors need them. */
export function ResultTechnicalDetails({ result }: { result: AnalysisResult }) {
  const { analysis, model } = result;
  const rows: Array<[string, string]> = [
    ["Requested by", analysis.requestedBy],
    ["Requested", formatResultDate(analysis.requestedAt)],
    ["Processing time", formatDuration(analysis.durationMs)],
    ["Model", model.name],
    ["Model version", model.version],
    ["Data preparation version", model.preprocessingVersion],
    ["Class mapping", model.classMappingVersion ?? "Recorded by active model"],
    [
      "Possible outputs",
      model.supportedClasses.join(", ") || "Supported classes were not supplied.",
    ],
    ...(model.deployedAt
      ? [["Model record date", formatResultDate(model.deployedAt)] as [string, string]]
      : []),
    ["Analysis ID", result.analysisId],
    ["Input record ID", analysis.inputSnapshotId],
  ];

  return (
    <details className="group rounded-xl border border-border bg-card shadow-sm">
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-6 py-4 focus-visible:outline-2 focus-visible:outline-ring sm:px-8 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block font-semibold text-foreground">
            Technical details
          </span>
          <span className="text-[0.9375rem] text-muted-foreground">
            Model version, processing time and record IDs
          </span>
        </span>
        <FiChevronDown
          className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </summary>
      <div className="border-t border-border px-6 py-5 sm:px-8">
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
      </div>
    </details>
  );
}
