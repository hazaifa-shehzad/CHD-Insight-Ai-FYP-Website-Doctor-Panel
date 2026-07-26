"use client";

import { LuRefreshCw, LuShieldCheck } from "react-icons/lu";
import { ClinicalDataForm } from "@/features/clinical-data/components/clinical-data-form";
import { ClinicalFormSkeleton } from "@/features/clinical-data/components/clinical-form-skeleton";
import { useClinicalData } from "@/features/clinical-data/hooks/use-clinical-data";
import { useCase } from "@/features/cases/hooks/use-case";
import { getCasePermissions } from "@/features/cases/utils/case-permissions";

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
  const caseQuery = useCase(caseId);
  const permissions = caseQuery.data
    ? getCasePermissions(caseQuery.data)
    : null;
  const resolvedCaseReference =
    caseReference ?? caseQuery.data?.caseReference;

  return (
    <main className="min-w-0 space-y-4">
      <header className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Clinical input
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
              Clinical data
            </h1>
            <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">
              Add the prenatal observations used to prepare this case for
              analysis.
            </p>
          </div>
          {resolvedCaseReference ? (
            <div className="self-start rounded-lg border border-border bg-muted/50 px-3 py-2 text-sm sm:self-auto">
              <span className="block text-xs font-medium text-muted-foreground">
                Case reference
              </span>
              <span className="font-semibold text-foreground">
                {resolvedCaseReference}
              </span>
            </div>
          ) : null}
        </div>
        <div className="mt-4 flex items-start gap-2 border-t border-border pt-3">
          <LuShieldCheck
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <p className="text-xs leading-5 text-muted-foreground">
            Use anonymized data only. CHD Insight AI supports clinical decisions
            and does not replace qualified medical diagnosis.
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
          readOnly={permissions ? !permissions.canEditClinicalData : true}
          statusMessage={permissions?.message}
        />
      ) : null}
    </main>
  );
}
