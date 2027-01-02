import Link from "next/link";
import type {
  Analysis,
  AnalysisStatus,
} from "@/features/analyses/types/analysis.types";
import {
  getAnalysisResultHref,
  getAnalysisStatusHref,
  isProcessingAnalysisStatus,
} from "@/features/analyses/utils/analysis-status.utils";

function getLabel(status: AnalysisStatus) {
  if (status === "COMPLETED") return "Completed";
  if (status === "FAILED") return "Failed";
  if (status === "CANCELLED") return "Cancelled";
  return isProcessingAnalysisStatus(status) ? "In progress" : "Not started";
}

/** Every attempt of the case, newest first. Each link opens that attempt only. */
export function AnalysisAttempts({ attempts }: { attempts: Analysis[] }) {
  return (
    <section
      aria-labelledby="analysis-attempts-title"
      className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
    >
      <h2
        id="analysis-attempts-title"
        className="text-lg font-semibold text-foreground"
      >
        All analyses of this case
      </h2>
      <ul className="mt-3 divide-y divide-border">
        {attempts.map(({ id, version, status, createdAt }) => {
          const completed = status === "COMPLETED";
          const label = completed ? "Open result" : "View attempt";
          return (
            <li
              key={id}
              className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3"
            >
              <div>
                <p className="font-medium text-foreground">
                  Attempt {version}: {getLabel(status)}
                </p>
                <p className="text-sm text-muted-foreground">
                  Requested{" "}
                  {new Intl.DateTimeFormat("en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(new Date(createdAt))}
                </p>
              </div>
              <Link
                aria-label={`${label} of attempt ${version}`}
                className="inline-flex min-h-11 items-center font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                href={
                  completed
                    ? getAnalysisResultHref(id)
                    : getAnalysisStatusHref(id)
                }
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
