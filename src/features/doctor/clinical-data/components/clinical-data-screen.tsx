"use client";

import { LuRefreshCw, LuShieldCheck } from "react-icons/lu";
import { ClinicalDataForm } from "@/features/clinical-data/components/clinical-data-form";
import { ClinicalFormSkeleton } from "@/features/clinical-data/components/clinical-form-skeleton";
import { useClinicalData } from "@/features/clinical-data/hooks/use-clinical-data";

interface ClinicalDataScreenProps {
  caseId: string;
  caseReference?: string;
  onCompleted?: () => void;
}

export function ClinicalDataScreen({
  caseId,
  caseReference,
  onCompleted,
}: ClinicalDataScreenProps) {
  const clinicalDataQuery = useClinicalData(caseId);

  return (
    <main className="min-w-0 space-y-6">
      <header className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">
              Clinical intelligence input
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Clinical data
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
              Enter original, clinically understandable values for the current
              prenatal case. Encoded and normalized model values are produced by
              the controlled backend preprocessing pipeline.
            </p>
          </div>
          {caseReference ? (
            <div className="rounded-lg border border-border bg-muted/50 px-3 py-2 text-sm">
              <span className="block text-xs font-medium text-muted-foreground">
                Case reference
              </span>
              <span className="font-semibold text-foreground">
                {caseReference}
              </span>
            </div>
          ) : null}
        </div>
        <div className="mt-5 flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4">
          <LuShieldCheck
            className="mt-0.5 size-5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <p className="text-sm leading-6 text-muted-foreground">
            Use anonymized research or demonstration data only. CHD Insight AI
            provides clinical decision support and does not replace diagnosis by
            a qualified medical professional.
          </p>
        </div>
      </header>

      {clinicalDataQuery.isLoading ? <ClinicalFormSkeleton /> : null}

      {clinicalDataQuery.isError ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
          <h2 className="text-base font-semibold text-foreground">
            Clinical data could not be loaded
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Check the connection and confirm that this case is still available
            to your account.
          </p>
          <button
            type="button"
            onClick={() => clinicalDataQuery.refetch()}
            className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            <LuRefreshCw className="size-4" aria-hidden="true" />
            Try again
          </button>
        </div>
      ) : null}

      {clinicalDataQuery.isSuccess ? (
        <ClinicalDataForm
          key={clinicalDataQuery.data.data?.updatedAt ?? "new-clinical-record"}
          caseId={caseId}
          initialValues={clinicalDataQuery.data.data?.values}
          lastSavedAt={clinicalDataQuery.data.data?.updatedAt}
          onCompleted={onCompleted}
        />
      ) : null}
    </main>
  );
}
