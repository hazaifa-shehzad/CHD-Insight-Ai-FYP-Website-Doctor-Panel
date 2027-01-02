"use client";

import { LuRefreshCw, LuShieldCheck } from "react-icons/lu";
import { ClinicalDataForm } from "@/features/clinical-data/components/clinical-data-form";
import { ClinicalFormSkeleton } from "@/features/clinical-data/components/clinical-form-skeleton";
import { ApiError } from "@/lib/api-error";
import { clinicalError } from "../hooks/use-save-clinical-data";
import {
  useClinicalFields,
  useClinicalData,
} from "@/features/clinical-data/hooks/use-clinical-data";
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
  const definitions = useClinicalFields();
  const error = clinicalDataQuery.error ?? definitions.error;
  const temporary =
    error instanceof ApiError &&
    (error.kind === "network" ||
      error.kind === "timeout" ||
      error.status === 429 ||
      (error.status ?? 0) >= 500);
  const caseQuery = useCase(caseId);
  const permissions = caseQuery.data
    ? getCasePermissions(caseQuery.data)
    : null;
  const resolvedCaseReference = caseReference ?? caseQuery.data?.caseReference;

  return (
    <div className="min-w-0 space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 pb-1">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Clinical data
          </h1>
          <p className="mt-2 max-w-3xl leading-7 text-muted-foreground">
            Use anonymized information. Keep repeated observations in source
            order and leave missing positions blank. Measurement units are not
            verified yet, so copy values exactly as they appear in the source.
          </p>
        </div>
        {resolvedCaseReference ? (
          <p className="text-[0.9375rem] leading-7 text-muted-foreground">
            Case reference{" "}
            <strong className="font-semibold text-foreground">
              {resolvedCaseReference}
            </strong>
          </p>
        ) : null}
      </header>

      {clinicalDataQuery.isPending || definitions.isPending ? (
        <ClinicalFormSkeleton />
      ) : null}

      {error ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
          <h2 className="text-base font-semibold text-foreground">
            {clinicalDataQuery.data && temporary
              ? "The latest record could not be checked"
              : "Clinical data could not be loaded"}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {clinicalError(error)}
            {clinicalDataQuery.data && definitions.data && temporary
              ? " Your entries are still below."
              : null}
          </p>
          <button
            type="button"
            onClick={() => {
              if (clinicalDataQuery.isError) void clinicalDataQuery.refetch();
              if (definitions.isError) void definitions.refetch();
            }}
            className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            <LuRefreshCw className="size-4" aria-hidden="true" />
            Try again
          </button>
        </div>
      ) : null}

      {clinicalDataQuery.data && definitions.data && (!error || temporary) ? (
        // A failed refresh must not take unfinished work off the screen. The
        // access gate hides everything when the doctor cannot be confirmed.
        <ClinicalDataForm
          caseId={caseId}
          key={caseId + String(permissions?.canEditClinicalData)}
          fields={definitions.data}
          record={clinicalDataQuery.data.data}
          onCompleted={onCompleted}
          readOnly={permissions ? !permissions.canEditClinicalData : true}
          statusMessage={permissions?.message}
        />
      ) : null}

      <p className="flex items-start gap-2 text-sm leading-6 text-muted-foreground">
        <LuShieldCheck
          className="mt-1 size-4 shrink-0 text-primary"
          aria-hidden="true"
        />
        CHD Insight AI supports clinical decisions and does not replace
        qualified medical diagnosis.
      </p>
    </div>
  );
}
