"use client";

import {
  HiArrowLeft,
  HiArrowPath,
  HiOutlineExclamationCircle,
} from "react-icons/hi2";

import { buttonStyles } from "@/components/ui/button-styles";
import { useExplainability } from "../hooks/use-explainability";
import type { ExplainabilityScreenProps } from "../types/explainability.types";
import { ExplainabilityLimitations } from "./explainability-limitations";
import { ExplainabilitySkeleton } from "./explainability-skeleton";

export function ExplainabilityScreen({
  analysisId,
  onBack,
}: ExplainabilityScreenProps) {
  const query = useExplainability(analysisId);

  if (query.isPending) {
    return <ExplainabilitySkeleton />;
  }

  if (query.isError || !query.data) {
    return (
      <section className="rounded-xl border border-destructive/25 bg-destructive/5 p-6 text-center">
        <HiOutlineExclamationCircle
          aria-hidden="true"
          className="mx-auto size-8 text-destructive"
        />
        <h1 className="mt-3 text-lg font-semibold text-foreground">
          Explainability data could not be loaded
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Check the analysis identifier or try the request again.
        </p>
        <button
          type="button"
          onClick={() => void query.refetch()}
          className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <HiArrowPath aria-hidden="true" className="size-4" />
          Retry
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {onBack ? (
        <button type="button" onClick={onBack} className={buttonStyles.quiet}>
          <HiArrowLeft aria-hidden="true" className="size-4" />
          Back
        </button>
      ) : null}

      <section className="rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Explainability is not available yet
        </h1>
        <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
          The system does not have an explanation for this analysis. It cannot
          show which parts of the images or which clinical values influenced
          the result.
        </p>
      </section>

      {query.data.limitations.length > 0 ? (
        <ExplainabilityLimitations limitations={query.data.limitations} />
      ) : null}
    </div>
  );
}
