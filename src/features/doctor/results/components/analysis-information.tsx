import { FiCalendar, FiClock, FiHash, FiUser } from "react-icons/fi";
import type { AnalysisInformationDetails } from "@/features/results/types/result.types";
import {
  formatDuration,
  formatResultDate,
} from "@/features/results/utils/result.utils";

interface AnalysisInformationProps {
  analysis: AnalysisInformationDetails;
  analysisId: string;
}

export function AnalysisInformation({
  analysis,
  analysisId,
}: AnalysisInformationProps) {
  return (
    <section
      className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
      aria-labelledby="analysis-information-title"
    >
      <h2
        id="analysis-information-title"
        className="text-lg font-semibold text-foreground"
      >
        Analysis information
      </h2>
      <dl className="mt-5 space-y-4">
        <div className="flex items-start gap-3">
          <FiCalendar
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Requested
            </dt>
            <dd className="mt-1 text-sm font-medium text-foreground">
              {formatResultDate(analysis.requestedAt)}
            </dd>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <FiClock
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Processing duration
            </dt>
            <dd className="mt-1 text-sm font-medium text-foreground">
              {formatDuration(analysis.durationMs)}
            </dd>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <FiUser
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Requested by
            </dt>
            <dd className="mt-1 text-sm font-medium text-foreground">
              {analysis.requestedBy}
            </dd>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <FiHash
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Traceability IDs
            </dt>
            <dd className="mt-1 break-all text-xs font-medium text-foreground">
              Analysis: {analysisId}
            </dd>
            <dd className="mt-1 break-all text-xs text-muted-foreground">
              Snapshot: {analysis.inputSnapshotId}
            </dd>
          </div>
        </div>
      </dl>
    </section>
  );
}
