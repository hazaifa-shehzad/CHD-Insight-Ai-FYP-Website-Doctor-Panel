"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { HiOutlineExclamationTriangle, HiOutlinePlus } from "react-icons/hi2";
import { toast } from "sonner";

import { ArchiveCaseDialog } from "@/features/cases/components/archive-case-dialog";
import { CaseDetailsDrawer } from "@/features/cases/components/case-details-drawer";
import { CaseFilters } from "@/features/cases/components/case-filters";
import { CasesTable } from "@/features/cases/components/cases-table";
import { CasesTableSkeleton } from "@/features/cases/components/cases-table-skeleton";
import { DeleteDraftDialog } from "@/features/cases/components/delete-draft-dialog";
import {
  CASE_ROUTES,
  DEFAULT_CASE_QUERY,
} from "@/features/cases/constants/case.constants";
import { useArchiveCase } from "@/features/cases/hooks/use-archive-case";
import { useCases } from "@/features/cases/hooks/use-cases";
import { useDeleteDraftCase } from "@/features/cases/hooks/use-delete-draft-case";
import type { ClinicalCase } from "@/features/cases/types/case.types";
import {
  resetCaseQuery,
  updateCaseQuery,
} from "@/features/cases/utils/case-query.utils";

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "An unexpected error occurred.";
}

export function CasesScreen() {
  const prefersReducedMotion = useReducedMotion();
  const [query, setQuery] = useState(DEFAULT_CASE_QUERY);
  const [previewCaseId, setPreviewCaseId] = useState<string | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<ClinicalCase | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ClinicalCase | null>(null);
  const deferredSearch = useDeferredValue(query.search);
  const casesQuery = useCases({ ...query, search: deferredSearch });
  const archiveMutation = useArchiveCase();
  const deleteMutation = useDeleteDraftCase();

  const handleArchive = async (reason: string) => {
    if (!archiveTarget) {
      return;
    }

    try {
      await archiveMutation.mutateAsync({
        caseId: archiveTarget.id,
        input: { reason },
      });
      toast.success(`${archiveTarget.caseNumber} was archived.`);
      setArchiveTarget(null);
    } catch (error) {
      toast.error("Unable to archive case", {
        description: getErrorMessage(error),
      });
      throw error;
    }
  };

  const handleDeleteDraft = async () => {
    if (!deleteTarget) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(`${deleteTarget.caseNumber} draft was deleted.`);
      setDeleteTarget(null);
    } catch (error) {
      toast.error("Unable to delete draft", {
        description: getErrorMessage(error),
      });
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <motion.header
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
        transition={{ duration: 0.3 }}
      >
        <div>
          <p className="text-sm font-semibold text-primary">
            Clinical workspace
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Patient cases
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Review prenatal CHD cases, monitor clinical workflow, and manage
            draft or archived records.
          </p>
        </div>
        <Link
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          href={CASE_ROUTES.new}
        >
          <HiOutlinePlus aria-hidden="true" className="size-5" />
          New case
        </Link>
      </motion.header>

      <motion.div
        animate={{ opacity: 1, y: 0 }}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
        transition={{ duration: 0.3, delay: 0.05 }}
      >
        <CaseFilters
          disabled={casesQuery.isFetching && !casesQuery.data}
          onPriorityChange={(priority) =>
            setQuery((current) => updateCaseQuery(current, { priority }))
          }
          onReset={() => setQuery(resetCaseQuery())}
          onSearchChange={(search) =>
            setQuery((current) => updateCaseQuery(current, { search }))
          }
          onStatusChange={(status) =>
            setQuery((current) => updateCaseQuery(current, { status }))
          }
          priority={query.priority}
          search={query.search}
          status={query.status}
        />
      </motion.div>

      {casesQuery.isPending ? <CasesTableSkeleton /> : null}

      {casesQuery.isError ? (
        <section className="rounded-xl border border-destructive/30 bg-destructive/5 px-5 py-10 text-center">
          <HiOutlineExclamationTriangle
            aria-hidden="true"
            className="mx-auto size-8 text-destructive"
          />
          <h2 className="mt-3 text-lg font-semibold text-foreground">
            Unable to load cases
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted-foreground">
            {getErrorMessage(casesQuery.error)}
          </p>
          <button
            className="mt-5 inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            onClick={() => void casesQuery.refetch()}
            type="button"
          >
            Try again
          </button>
        </section>
      ) : null}

      {casesQuery.data ? (
        <motion.div
          animate={{ opacity: 1 }}
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <CasesTable
            data={casesQuery.data.items}
            onArchive={setArchiveTarget}
            onDeleteDraft={setDeleteTarget}
            onPageChange={(page) =>
              setQuery((current) => updateCaseQuery(current, { page }))
            }
            onPageSizeChange={(pageSize) =>
              setQuery((current) => updateCaseQuery(current, { pageSize }))
            }
            onPreview={(clinicalCase) => setPreviewCaseId(clinicalCase.id)}
            onSortChange={(sortBy, sortDirection) =>
              setQuery((current) =>
                updateCaseQuery(current, { sortBy, sortDirection, page: 1 }),
              )
            }
            page={casesQuery.data.page}
            pageSize={casesQuery.data.pageSize}
            sortBy={query.sortBy}
            sortDirection={query.sortDirection}
            total={casesQuery.data.total}
            totalPages={casesQuery.data.totalPages}
          />
        </motion.div>
      ) : null}

      <CaseDetailsDrawer
        caseId={previewCaseId}
        onOpenChange={(open) => {
          if (!open) {
            setPreviewCaseId(null);
          }
        }}
        open={Boolean(previewCaseId)}
      />
      <ArchiveCaseDialog
        caseNumber={archiveTarget?.caseNumber}
        isSubmitting={archiveMutation.isPending}
        onConfirm={handleArchive}
        onOpenChange={(open) => {
          if (!open && !archiveMutation.isPending) {
            setArchiveTarget(null);
          }
        }}
        open={Boolean(archiveTarget)}
      />
      <DeleteDraftDialog
        caseNumber={deleteTarget?.caseNumber}
        isSubmitting={deleteMutation.isPending}
        onConfirm={handleDeleteDraft}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) {
            setDeleteTarget(null);
          }
        }}
        open={Boolean(deleteTarget)}
      />
    </div>
  );
}
