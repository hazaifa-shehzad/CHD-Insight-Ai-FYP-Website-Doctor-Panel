"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  HiChevronLeft,
  HiOutlineArchiveBox,
  HiOutlineExclamationTriangle,
  HiOutlinePencilSquare,
  HiOutlineTrash,
} from "react-icons/hi2";
import { toast } from "sonner";

import { ArchiveCaseDialog } from "@/features/cases/components/archive-case-dialog";
import { CaseDetailsSkeleton } from "@/features/cases/components/case-details-skeleton";
import { CaseStatusTimeline } from "@/features/cases/components/case-status-timeline";
import { CaseSummaryCard } from "@/features/cases/components/case-summary-card";
import { DeleteDraftDialog } from "@/features/cases/components/delete-draft-dialog";
import { EditCaseForm } from "@/features/cases/components/edit-case-form";
import { CASE_ROUTES } from "@/features/cases/constants/case.constants";
import { useArchiveCase } from "@/features/cases/hooks/use-archive-case";
import { useCase } from "@/features/cases/hooks/use-case";
import { useDeleteDraftCase } from "@/features/cases/hooks/use-delete-draft-case";
import { useUpdateCase } from "@/features/cases/hooks/use-update-case";
import type { EditCaseFormValues } from "@/features/cases/schemas/case.schema";
import { isCaseEditable } from "@/features/cases/utils/case-status.utils";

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
  const [isEditing, setIsEditing] = useState(initialMode === "edit");
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const caseQuery = useCase(caseId);
  const updateMutation = useUpdateCase();
  const archiveMutation = useArchiveCase();
  const deleteMutation = useDeleteDraftCase();

  const handleUpdate = async (values: EditCaseFormValues) => {
    try {
      await updateMutation.mutateAsync({ caseId, input: values });
      toast.success("Case details updated.");
      setIsEditing(false);
      router.replace(CASE_ROUTES.details(caseId));
    } catch (error) {
      toast.error("Unable to update case", {
        description: getErrorMessage(error),
      });
    }
  };

  const handleArchive = async (reason: string) => {
    try {
      await archiveMutation.mutateAsync({ caseId, input: { reason } });
      toast.success("Case archived successfully.");
      setArchiveOpen(false);
    } catch (error) {
      toast.error("Unable to archive case", {
        description: getErrorMessage(error),
      });
      throw error;
    }
  };

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(caseId);
      toast.success("Draft case deleted.");
      router.push(CASE_ROUTES.list);
    } catch (error) {
      toast.error("Unable to delete draft", {
        description: getErrorMessage(error),
      });
    }
  };

  if (caseQuery.isPending) {
    return (
      <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <CaseDetailsSkeleton />
      </div>
    );
  }

  if (caseQuery.isError || !caseQuery.data) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 text-center sm:px-6">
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
  const canEdit = isCaseEditable(clinicalCase.status);
  const showEditForm = isEditing && canEdit;

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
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
          <p className="mt-5 text-sm font-semibold text-primary">
            Clinical case
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {clinicalCase.caseNumber}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Last updated {formatDateTime(clinicalCase.updatedAt)}
          </p>
        </div>
        {!showEditForm ? (
          <div className="flex flex-wrap gap-2">
            {canEdit ? (
              <button
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                onClick={() => setIsEditing(true)}
                type="button"
              >
                <HiOutlinePencilSquare aria-hidden="true" className="size-4" />
                Edit
              </button>
            ) : null}
            {clinicalCase.status === "draft" ? (
              <button
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-destructive/40 bg-background px-4 text-sm font-semibold text-destructive transition hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive"
                onClick={() => setDeleteOpen(true)}
                type="button"
              >
                <HiOutlineTrash aria-hidden="true" className="size-4" />
                Delete draft
              </button>
            ) : clinicalCase.status !== "archived" ? (
              <button
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-amber-300 bg-background px-4 text-sm font-semibold text-amber-800 transition hover:bg-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 dark:border-amber-900 dark:text-amber-300 dark:hover:bg-amber-950/40"
                onClick={() => setArchiveOpen(true)}
                type="button"
              >
                <HiOutlineArchiveBox aria-hidden="true" className="size-4" />
                Archive
              </button>
            ) : null}
          </div>
        ) : null}
      </motion.header>

      {showEditForm ? (
        <EditCaseForm
          clinicalCase={clinicalCase}
          isSubmitting={updateMutation.isPending}
          onCancel={() => {
            setIsEditing(false);
            router.replace(CASE_ROUTES.details(caseId));
          }}
          onSubmit={handleUpdate}
        />
      ) : (
        <motion.div
          animate={{ opacity: 1 }}
          className="space-y-6"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <CaseSummaryCard clinicalCase={clinicalCase} />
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
                  <dt className="text-muted-foreground">Suspected CHD type</dt>
                  <dd className="mt-1 font-medium text-foreground">
                    {clinicalCase.suspectedChdType ?? "Not specified"}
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

      <ArchiveCaseDialog
        caseNumber={clinicalCase.caseNumber}
        isSubmitting={archiveMutation.isPending}
        onConfirm={handleArchive}
        onOpenChange={setArchiveOpen}
        open={archiveOpen}
      />
      <DeleteDraftDialog
        caseNumber={clinicalCase.caseNumber}
        isSubmitting={deleteMutation.isPending}
        onConfirm={handleDelete}
        onOpenChange={setDeleteOpen}
        open={deleteOpen}
      />
    </div>
  );
}
