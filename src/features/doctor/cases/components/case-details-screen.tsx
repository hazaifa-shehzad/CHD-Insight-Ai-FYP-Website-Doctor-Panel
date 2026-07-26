"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  HiArrowRight,
  HiChevronLeft,
  HiOutlineArrowPath,
  HiOutlineDocumentDuplicate,
  HiOutlineExclamationTriangle,
} from "react-icons/hi2";
import { toast } from "sonner";

import { CaseDetailsSkeleton } from "@/features/cases/components/case-details-skeleton";
import { CaseStatusTimeline } from "@/features/cases/components/case-status-timeline";
import { CaseSummaryCard } from "@/features/cases/components/case-summary-card";
import { EditCaseForm } from "@/features/cases/components/edit-case-form";
import { CASE_ROUTES } from "@/features/cases/constants/case.constants";
import { useCase } from "@/features/cases/hooks/use-case";
import { useRestoreCase } from "@/features/cases/hooks/use-restore-case";
import { useUpdateCase } from "@/features/cases/hooks/use-update-case";
import { useCreateCaseRevision } from "@/features/cases/hooks/use-create-case-revision";
import type { EditCaseFormValues } from "@/features/cases/schemas/case.schema";
import {
  getCaseStatusBadgeClasses,
  getCaseStatusLabel,
} from "@/features/cases/utils/case-status.utils";
import { getCasePermissions } from "@/features/cases/utils/case-permissions";

interface CaseDetailsScreenProps {
  caseId: string;
  initialMode?: "view" | "edit";
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "An unexpected error occurred.";
}

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function CaseDetailsScreen({
  caseId,
  initialMode = "view",
}: CaseDetailsScreenProps) {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const caseQuery = useCase(caseId);
  const updateMutation = useUpdateCase();
  const restoreMutation = useRestoreCase();
  const revisionMutation = useCreateCaseRevision();

  const handleUpdate = async (values: EditCaseFormValues) => {
    try {
      await updateMutation.mutateAsync({ caseId, input: values });
      toast.success("Case details updated.");
      router.replace(CASE_ROUTES.details(caseId));
    } catch (error) {
      toast.error("Unable to update case", {
        description: getErrorMessage(error),
      });
    }
  };

  const handleCreateRevision = async () => {
    try {
      const revision = await revisionMutation.mutateAsync(caseId);
      toast.success("Revised analysis case created.", {
        description: revision.caseReference,
      });
      router.push(CASE_ROUTES.workflow.clinicalData(revision.id));
    } catch (error) {
      toast.error("Unable to create revised analysis", {
        description: getErrorMessage(error),
      });
    }
  };

  const handleRestore = async () => {
    try {
      await restoreMutation.mutateAsync(caseId);
      toast.success("Case restored.");
    } catch (error) {
      toast.error("Unable to restore case", {
        description: getErrorMessage(error),
      });
    }
  };

  if (caseQuery.isPending) {
    return (
      <div className="w-full">
        <CaseDetailsSkeleton />
      </div>
    );
  }

  if (caseQuery.isError || !caseQuery.data) {
    return (
      <div className="w-full py-16 text-center">
        <HiOutlineExclamationTriangle
          aria-hidden="true"
          className="mx-auto size-10 text-destructive"
        />
        <h1 className="mt-4 text-xl font-semibold text-foreground">
          Unable to load case
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          {caseQuery.isError
            ? getErrorMessage(caseQuery.error)
            : "The requested case could not be found."}
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            href={CASE_ROUTES.list}
          >
            Back to cases
          </Link>
          <button
            className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            onClick={() => void caseQuery.refetch()}
            type="button"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const clinicalCase = caseQuery.data;
  const permissions = getCasePermissions(clinicalCase);
  const canEdit = permissions.canEditCaseInformation;
  const showEditForm = initialMode === "edit" && canEdit;
  const base = CASE_ROUTES.details(caseId);
  const primaryAction =
    clinicalCase.status === "draft"
      ? {
          label: "Continue case",
          href: CASE_ROUTES.workflow.clinicalData(caseId),
        }
      : clinicalCase.status === "ready_for_analysis"
        ? {
            label: "Review and analyse",
            href: CASE_ROUTES.workflow.review(caseId),
          }
        : clinicalCase.status === "processing"
          ? { label: "View analysis status", href: `${base}/analysis` }
          : clinicalCase.status === "completed"
            ? { label: "View result", href: `${base}/result` }
            : clinicalCase.status === "failed"
              ? { label: "Review failure", href: `${base}/analysis` }
              : null;

  return (
    <main className="w-full space-y-6">
      <motion.header
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
        transition={{ duration: 0.3 }}
      >
        <div>
          <Link
            className="inline-flex items-center gap-1 rounded-md text-sm font-medium text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            href={CASE_ROUTES.list}
          >
            <HiChevronLeft aria-hidden="true" className="size-4" />
            Back to cases
          </Link>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {clinicalCase.caseReference}
            </h1>
            <span
              className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${getCaseStatusBadgeClasses(
                clinicalCase.status,
              )}`}
            >
              {getCaseStatusLabel(clinicalCase.status)}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
            <span>Last updated {formatDateTime(clinicalCase.updatedAt)}</span>
            <span>Referring clinician: {clinicalCase.referringClinician}</span>
          </div>
        </div>
        {!showEditForm ? (
          <div className="flex flex-wrap gap-2">
            {primaryAction ? (
              <Link
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                href={primaryAction.href}
              >
                {primaryAction.label}
                <HiArrowRight aria-hidden="true" className="size-4" />
              </Link>
            ) : null}
            {clinicalCase.status === "archived" &&
            permissions.canRestoreCase ? (
              <button
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={restoreMutation.isPending}
                onClick={() => void handleRestore()}
                type="button"
              >
                <HiOutlineArrowPath aria-hidden="true" className="size-4" />
                {restoreMutation.isPending ? "Restoring…" : "Restore"}
              </button>
            ) : null}
            {permissions.canCreateRevision ? (
              <button
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted disabled:opacity-60"
                disabled={revisionMutation.isPending}
                onClick={() => void handleCreateRevision()}
                type="button"
              >
                <HiOutlineDocumentDuplicate
                  aria-hidden="true"
                  className="size-4"
                />
                {revisionMutation.isPending
                  ? "Creating revision…"
                  : "Create revised analysis"}
              </button>
            ) : null}
          </div>
        ) : null}
      </motion.header>
      <div
        className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground"
        role="status"
      >
        {permissions.message}
      </div>

      {showEditForm ? (
        <EditCaseForm
          clinicalCase={clinicalCase}
          isSubmitting={updateMutation.isPending}
          onCancel={() => router.replace(CASE_ROUTES.details(caseId))}
          onSubmit={handleUpdate}
        />
      ) : (
        <motion.div
          animate={{ opacity: 1 }}
          className="space-y-6"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <CaseSummaryCard clinicalCase={clinicalCase} showIdentity={false} />
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(340px,0.65fr)]">
            <section
              aria-labelledby="clinical-information-heading"
              className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
            >
              <h2
                className="text-lg font-semibold text-foreground"
                id="clinical-information-heading"
              >
                Clinical information
              </h2>
              <dl className="mt-5 grid gap-x-6 gap-y-5 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Referring clinician</dt>
                  <dd className="mt-1 font-medium text-foreground">
                    {clinicalCase.referringClinician}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Facility</dt>
                  <dd className="mt-1 font-medium text-foreground">
                    {clinicalCase.facility}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Created</dt>
                  <dd className="mt-1 font-medium text-foreground">
                    {formatDateTime(clinicalCase.createdAt)}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-muted-foreground">Clinical notes</dt>
                  <dd className="mt-1 whitespace-pre-wrap leading-6 text-foreground">
                    {clinicalCase.clinicalNotes ?? "No clinical notes added."}
                  </dd>
                </div>
              </dl>
            </section>
            <CaseStatusTimeline events={clinicalCase.timeline} />
          </div>
        </motion.div>
      )}
    </main>
  );
}
