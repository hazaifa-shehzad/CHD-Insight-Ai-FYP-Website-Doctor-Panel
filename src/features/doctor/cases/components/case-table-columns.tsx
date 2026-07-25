import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import {
  HiOutlineArchiveBox,
  HiOutlineEye,
  HiOutlinePencilSquare,
  HiOutlineTrash,
} from "react-icons/hi2";

import { CASE_ROUTES } from "@/features/cases/constants/case.constants";
import type { ClinicalCase } from "@/features/cases/types/case.types";
import {
  getCasePriorityBadgeClasses,
  getCaseStatusBadgeClasses,
  getCaseStatusLabel,
} from "@/features/cases/utils/case-status.utils";

interface CaseTableActions {
  onPreview: (clinicalCase: ClinicalCase) => void;
  onArchive: (clinicalCase: ClinicalCase) => void;
  onDeleteDraft: (clinicalCase: ClinicalCase) => void;
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function CaseRowActions({
  clinicalCase,
  onPreview,
  onArchive,
  onDeleteDraft,
}: CaseTableActions & { clinicalCase: ClinicalCase }) {
  return (
    <div className="flex items-center justify-end gap-1">
      <button
        aria-label={`Preview ${clinicalCase.caseNumber}`}
        className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        onClick={() => onPreview(clinicalCase)}
        title="Preview case"
        type="button"
      >
        <HiOutlineEye aria-hidden="true" className="size-4" />
      </button>
      {clinicalCase.status !== "archived" &&
      clinicalCase.status !== "report_ready" ? (
        <Link
          aria-label={`Edit ${clinicalCase.caseNumber}`}
          className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          href={CASE_ROUTES.edit(clinicalCase.id)}
          title="Edit case"
        >
          <HiOutlinePencilSquare aria-hidden="true" className="size-4" />
        </Link>
      ) : null}
      {clinicalCase.status === "draft" ? (
        <button
          aria-label={`Delete draft ${clinicalCase.caseNumber}`}
          className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive"
          onClick={() => onDeleteDraft(clinicalCase)}
          title="Delete draft"
          type="button"
        >
          <HiOutlineTrash aria-hidden="true" className="size-4" />
        </button>
      ) : clinicalCase.status !== "archived" ? (
        <button
          aria-label={`Archive ${clinicalCase.caseNumber}`}
          className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-amber-100 hover:text-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 dark:hover:bg-amber-950/50 dark:hover:text-amber-300"
          onClick={() => onArchive(clinicalCase)}
          title="Archive case"
          type="button"
        >
          <HiOutlineArchiveBox aria-hidden="true" className="size-4" />
        </button>
      ) : null}
    </div>
  );
}

export function createCaseTableColumns(
  actions: CaseTableActions,
): ColumnDef<ClinicalCase>[] {
  return [
    {
      accessorKey: "caseNumber",
      header: "Case",
      cell: ({ row }) => (
        <div className="min-w-36">
          <Link
            className="font-semibold text-primary underline-offset-4 transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            href={CASE_ROUTES.details(row.original.id)}
          >
            {row.original.caseNumber}
          </Link>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {row.original.patientIdentifier}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "patientIdentifier",
      header: "Clinical profile",
      cell: ({ row }) => (
        <div className="min-w-40">
          <p className="font-medium text-foreground">
            {row.original.patientIdentifier}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {row.original.gestationalAgeWeeks} weeks · age{" "}
            {row.original.maternalAge}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "studyDate",
      header: "Study date",
      cell: ({ getValue }) => (
        <span className="whitespace-nowrap text-sm text-foreground">
          {formatDate(getValue() as string)}
        </span>
      ),
    },
    {
      accessorKey: "priority",
      header: "Priority",
      cell: ({ row }) => (
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${getCasePriorityBadgeClasses(
            row.original.priority,
          )}`}
        >
          {row.original.priority}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <span
          className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${getCaseStatusBadgeClasses(
            row.original.status,
          )}`}
        >
          {getCaseStatusLabel(row.original.status)}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      enableSorting: false,
      cell: ({ row }) => (
        <CaseRowActions {...actions} clinicalCase={row.original} />
      ),
    },
  ];
}
