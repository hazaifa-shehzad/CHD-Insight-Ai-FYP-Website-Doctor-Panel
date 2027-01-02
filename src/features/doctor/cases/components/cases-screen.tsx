"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { HiOutlineExclamationTriangle, HiOutlinePlus } from "react-icons/hi2";

import { ArchiveCaseDialog } from "@/features/cases/components/archive-case-dialog";
import { CaseDetailsDrawer } from "@/features/cases/components/case-details-drawer";
import { CaseFilters } from "@/features/cases/components/case-filters";
import { CasesTable } from "@/features/cases/components/cases-table";
import { CasesTableSkeleton } from "@/features/cases/components/cases-table-skeleton";
import {
  CASE_ROUTES,
  DEFAULT_CASE_QUERY,
} from "@/features/cases/constants/case.constants";
import { useCases } from "@/features/cases/hooks/use-cases";
import type { ClinicalCase } from "@/features/cases/types/case.types";
import {
  resetCaseQuery,
  updateCaseQuery,
} from "@/features/cases/utils/case-query.utils";

import { caseError } from "../utils/case-errors";

export function CasesScreen() {
  const prefersReducedMotion = useReducedMotion();
  const [query, setQuery] = useState(DEFAULT_CASE_QUERY);
  const [previewCaseId, setPreviewCaseId] = useState<string | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<ClinicalCase | null>(null);
  const [search, setSearch] = useState("");
  useEffect(() => {
    if (search.trim() === query.search) return;
    const timer = setTimeout(
      () =>
        setQuery((current) =>
          updateCaseQuery(current, { search: search.trim() }),
        ),
      300,
    );
    return () => clearTimeout(timer);
  }, [search, query.search]);

  const casesQuery = useCases(query);
  const lastPage = Math.max(1, casesQuery.data?.totalPages ?? query.page);
  if (casesQuery.isSuccess && query.page > lastPage) {
    setQuery({ ...query, page: lastPage });
  }
  const searching = search.trim() !== query.search;

  return (
    <div className="w-full space-y-6">
      <motion.header
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
        transition={{ duration: 0.3 }}
      >
        <div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Cases
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Review anonymized prenatal CHD cases, monitor clinical workflow, and
            manage draft or archived records.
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
          onPriorityChange={(priority) =>
            setQuery((current) => updateCaseQuery(current, { priority }))
          }
          onReset={() => {
            setSearch("");
            setQuery(resetCaseQuery());
          }}
          onSearchChange={setSearch}
          onStatusChange={(status) =>
            setQuery((current) => updateCaseQuery(current, { status }))
          }
          priority={query.priority}
          search={search}
          status={query.status}
        />
      </motion.div>

      {searching || casesQuery.isPending ? <CasesTableSkeleton /> : null}

      {!searching && casesQuery.isError ? (
        <section className="rounded-xl border border-destructive/30 bg-destructive/5 px-5 py-10 text-center">
          <HiOutlineExclamationTriangle
            aria-hidden="true"
            className="mx-auto size-8 text-destructive"
          />
          <h2 className="mt-3 text-lg font-semibold text-foreground">
            Unable to load cases
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted-foreground">
            {caseError(casesQuery.error)}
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

      {!searching && casesQuery.isSuccess ? (
        <motion.div
          animate={{ opacity: 1 }}
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <CasesTable
            data={casesQuery.data.items}
            onArchive={setArchiveTarget}
            filtered={
              Boolean(query.search) ||
              query.status !== "all" ||
              query.priority !== "all"
            }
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
      {archiveTarget && (
        <ArchiveCaseDialog
          key={archiveTarget.id}
          clinicalCase={archiveTarget}
          onClose={() => setArchiveTarget(null)}
        />
      )}
    </div>
  );
}
