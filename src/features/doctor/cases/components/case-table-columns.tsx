import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import {
  HiOutlineArchiveBox,
  HiOutlineEye,
  HiOutlinePencilSquare,
} from "react-icons/hi2";

import { CASE_ROUTES } from "@/features/cases/constants/case.constants";
import type { ClinicalCase } from "@/features/cases/types/case.types";
import {
  formatStudyDate,
  getCasePriorityBadgeClasses,
  getCaseStatusBadgeClasses,
  getCaseStatusLabel,
} from "@/features/cases/utils/case-status.utils";
import { getCasePermissions } from "@/features/cases/utils/case-permissions";

interface CaseTableActions {
  onPreview: (clinicalCase: ClinicalCase) => void;
  onArchive: (clinicalCase: ClinicalCase) => void;
}

export function CaseRowActions({
  clinicalCase,
  onPreview,
  onArchive,
}: CaseTableActions & { clinicalCase: ClinicalCase }) {
  return (
    <div className="flex items-center justify-end gap-1">
      <button
        aria-label={`Preview ${clinicalCase.caseReference}`}
        className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        onClick={() => onPreview(clinicalCase)}
        title="Preview case"
        type="button"
      >
        <HiOutlineEye aria-hidden="true" className="size-4" />
      </button>
      {getCasePermissions(clinicalCase).canEditCaseInformation ? (
        <Link
          aria-label={`Edit ${clinicalCase.caseReference}`}
          className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          href={CASE_ROUTES.edit(clinicalCase.id)}
          title="Edit case"
        >
          <HiOutlinePencilSquare aria-hidden="true" className="size-4" />
        </Link>
      ) : null}
      {getCasePermissions(clinicalCase).canArchiveCase ? (
        <button
          aria-label={`Archive ${clinicalCase.caseReference}`}
          className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-amber-100 hover:text-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600  "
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
      accessorKey: "caseReference",
      header: "Case",
      cell: ({ row }) => (
        <div className="min-w-36">
          <Link
            className="font-semibold text-primary underline-offset-4 transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            href={CASE_ROUTES.details(row.original.id)}
          >
            <span className="break-all">{row.original.caseReference}</span>
          </Link>
          <p className="text-xs text-muted-foreground">
            Images: {row.original.imageCount}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "referringClinician",
      header: "Referring clinician",
      enableSorting: false,
      cell: ({ row }) => (
        <div className="min-w-40">
          <p className="font-medium text-foreground">
            {row.original.referringClinician}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {row.original.facility}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "studyDate",
      header: "Study date",
      cell: ({ getValue }) => (
        <span className="whitespace-nowrap text-sm text-foreground">
          {formatStudyDate(getValue() as string)}
        </span>
      ),
    },
    {
      accessorKey: "priority",
      header: "Priority",
      cell: ({ row }) => (
        <span
          className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-semibold capitalize ${getCasePriorityBadgeClasses(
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
          className={`inline-flex whitespace-nowrap rounded-md px-2 py-1 text-xs font-semibold ${getCaseStatusBadgeClasses(
            row.original.status,
          )}`}
        >
          {getCaseStatusLabel(row.original.status)}
        </span>
      ),
    },
    {
      accessorKey: "updatedAt",
      header: "Updated",
      cell: ({ row }) => new Date(row.original.updatedAt).toLocaleDateString(),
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
