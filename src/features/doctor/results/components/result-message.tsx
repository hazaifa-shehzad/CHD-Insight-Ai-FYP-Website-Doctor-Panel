import Link from "next/link";
import { FiRefreshCw } from "react-icons/fi";
import { buttonStyles } from "@/components/ui/button-styles";
import type { Analysis } from "@/features/analyses/types/analysis.types";
import { isProcessingAnalysisStatus } from "@/features/analyses/utils/analysis-status.utils";
import { ApiError } from "@/lib/api-error";
import { ResultNotReady } from "../hooks/use-analysis-result";

interface ResultMessageProps {
  title: string;
  description: string;
  links?: ReadonlyArray<{ label: string; href: string }>;
  onRetry?: () => void;
}

/** Shown instead of a result. It never names a class. */
export function ResultMessage({
  title,
  description,
  links = [],
  onRetry,
}: ResultMessageProps) {
  return (
    <section
      className="rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8"
      role="status"
    >
      <h1 className="text-xl font-semibold text-foreground">{title}</h1>
      <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">
        {description}
      </p>
      {links.length > 0 || onRetry ? (
        <div className="mt-5 flex flex-wrap gap-3">
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className={buttonStyles.primary}
            >
              <FiRefreshCw aria-hidden="true" /> Try again
            </button>
          ) : null}
          {links.map(({ label, href }, index) => (
            <Link
              key={href}
              href={href}
              className={
                index === 0 && !onRetry
                  ? buttonStyles.primary
                  : buttonStyles.secondary
              }
            >
              {label}
            </Link>
          ))}
        </div>
      ) : null}
    </section>
  );
}

/** What an unfinished attempt says about itself, with the way to its progress page. */
export function unfinishedAttempt(attempt: Analysis) {
  const href = `/doctor/analyses/${encodeURIComponent(attempt.id)}/processing`;
  if (isProcessingAnalysisStatus(attempt.status))
    return {
      title: "The analysis is still running",
      description: "The result appears here when the analysis has finished.",
      link: { label: "View progress", href },
    };
  if (attempt.status === "FAILED")
    return {
      title: "The analysis did not finish",
      description: "It failed before it produced a result.",
      link: { label: "View the failed analysis", href },
    };
  return {
    title: "This analysis has no result",
    description: "It was not run to the end.",
    link: { label: "View the analysis", href },
  };
}

/** Explains why one analysis has no result to show, without server details. */
export function ResultProblem({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) {
  if (error instanceof ResultNotReady) {
    const { title, description, link } = unfinishedAttempt(error.attempt);
    return (
      <ResultMessage title={title} description={description} links={[link]} />
    );
  }
  if (error instanceof ApiError && [403, 404].includes(error.status ?? 0))
    return (
      <ResultMessage
        title="Result not found"
        description="This result does not exist, or you do not have access to it."
        links={[{ label: "Go to cases", href: "/doctor/cases" }]}
      />
    );
  if (error instanceof ApiError && error.kind !== "invalid")
    return (
      <ResultMessage
        title="The result could not be loaded"
        description="The server could not be reached or is busy. Try again in a moment."
        onRetry={onRetry}
      />
    );
  return (
    <ResultMessage
      title="The result could not be verified"
      description="The saved record is missing or does not match this analysis, so no result is shown."
      onRetry={onRetry}
    />
  );
}
