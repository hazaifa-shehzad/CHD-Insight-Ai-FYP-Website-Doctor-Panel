"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useState, useRef } from "react";
import { ArchiveCaseDialog } from "./archive-case-dialog";
import { CaseActionDialog } from "./case-action-dialog";
import { caseError } from "../utils/case-errors";
import { useRouter } from "next/navigation";
import {
  HiArrowRight,
  HiChevronLeft,
  HiOutlineArrowPath,
  HiOutlineDocumentDuplicate,
} from "react-icons/hi2";
import { toast } from "sonner";

import { buttonStyles } from "@/components/ui/button-styles";
import { CaseStatusTimeline } from "@/features/cases/components/case-status-timeline";
import { EditCaseForm } from "@/features/cases/components/edit-case-form";
import { CASE_ROUTES } from "@/features/cases/constants/case.constants";
import { useCase } from "@/features/cases/hooks/use-case";
import { useUpdateCase } from "@/features/cases/hooks/use-update-case";
import type { EditCaseFormValues } from "@/features/cases/schemas/case.schema";
import {
  getCaseStatusBadgeClasses,
  formatStudyDate,
  getCaseStatusLabel,
} from "@/features/cases/utils/case-status.utils";
import { getCasePermissions } from "@/features/cases/utils/case-permissions";

interface CaseDetailsScreenProps {
  caseId: string;
  initialMode?: "view" | "edit";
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

  const [action, setAction] = useState<
    "archive" | "restore" | "revision" | null
  >(null);
  const locked = useRef(false);
  const handleUpdate = (values: EditCaseFormValues, version: string) => {
    if (locked.current) return;
    locked.current = true;
    updateMutation.mutate(
      { caseId, input: values, version },
      {
        onSuccess: () => {
          toast.success("Case details updated.");
          router.replace(CASE_ROUTES.details(caseId));
        },
        onError: () => {
          locked.current = false;
        },
      },
    );
  };

  // The parent CaseBoundary owns loading, access errors and retries.
  if (!caseQuery.data) return null;
  const clinicalCase = caseQuery.data;
  const permissions = getCasePermissions(clinicalCase);
  const canEdit = permissions.canEditCaseInformation;
  const showEditForm = initialMode === "edit" && canEdit;
  const base = CASE_ROUTES.details(caseId);
  const imageCount = clinicalCase.imageCount;
  const details: ReadonlyArray<[label: string, value: string]> = [
    ["Study date", formatStudyDate(clinicalCase.studyDate)],
    [
      "Priority",
      clinicalCase.priority.charAt(0).toUpperCase() +
        clinicalCase.priority.slice(1),
    ],
    ["Ultrasound images", imageCount > 0 ? `${imageCount} added` : "None yet"],
    ["Referring clinician", clinicalCase.referringClinician],
    ["Facility", clinicalCase.facility],
    ["Created", formatDateTime(clinicalCase.createdAt)],
    [
      "Clinical notes",
      clinicalCase.clinicalNotes?.trim() || "No clinical notes added.",
    ],
  ];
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
    <div className="w-full space-y-6">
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
            <h1 className="break-all text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {clinicalCase.caseReference}
            </h1>
            <span
              className={`inline-flex rounded-md px-2 py-1 text-xs font-semibold ${getCaseStatusBadgeClasses(
                clinicalCase.status,
              )}`}
            >
              {getCaseStatusLabel(clinicalCase.status)}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
            <span>Last updated {formatDateTime(clinicalCase.updatedAt)}</span>
          </div>
        </div>
        {!showEditForm ? (
          <div className="flex flex-wrap gap-2">
            {canEdit && (
              <Link
                className={buttonStyles.secondary}
                href={CASE_ROUTES.edit(caseId)}
              >
                Edit case
              </Link>
            )}
            {permissions.canArchiveCase && (
              <button
                className={buttonStyles.secondary}
                type="button"
                onClick={() => setAction("archive")}
              >
                Archive
              </button>
            )}
            {primaryAction ? (
              <Link className={buttonStyles.primary} href={primaryAction.href}>
                {primaryAction.label}
                <HiArrowRight aria-hidden="true" className="size-4" />
              </Link>
            ) : null}
            {clinicalCase.status === "archived" &&
            permissions.canRestoreCase ? (
              <button
                className={buttonStyles.primary}
                onClick={() => setAction("restore")}
                type="button"
              >
                <HiOutlineArrowPath aria-hidden="true" className="size-4" />
                Restore
              </button>
            ) : null}
            {permissions.canCreateRevision ? (
              <button
                className={buttonStyles.secondary}
                onClick={() => setAction("revision")}
                type="button"
              >
                <HiOutlineDocumentDuplicate
                  aria-hidden="true"
                  className="size-4"
                />
                Create revision
              </button>
            ) : null}
          </div>
        ) : null}
      </motion.header>
      <p
        className="text-[0.9375rem] leading-6 text-muted-foreground"
        role="status"
      >
        {permissions.message}
      </p>

      {clinicalCase.revisionOfCaseId && (
        <Link
          className="text-sm text-primary underline"
          href={CASE_ROUTES.details(clinicalCase.revisionOfCaseId)}
        >
          View original case for this revision
        </Link>
      )}
      {clinicalCase.archivedAt && (
        <p className="text-sm">
          Archived {formatDateTime(clinicalCase.archivedAt)}
          {clinicalCase.archivedFromStatus &&
            " from " + getCaseStatusLabel(clinicalCase.archivedFromStatus)}
        </p>
      )}
      {action === "archive" && permissions.canArchiveCase && (
        <ArchiveCaseDialog
          clinicalCase={clinicalCase}
          onClose={() => setAction(null)}
        />
      )}
      {((action === "revision" && permissions.canCreateRevision) ||
        (action === "restore" && permissions.canRestoreCase)) && (
        <CaseActionDialog
          action={action}
          clinicalCase={clinicalCase}
          onClose={() => setAction(null)}
        />
      )}
      {updateMutation.isError && (
        <p role="alert" className="text-sm text-destructive">
          {caseError(updateMutation.error, true)}
        </p>
      )}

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
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
            <section
              aria-labelledby="case-details-heading"
              className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-7"
            >
              <h2
                className="text-xl font-semibold text-foreground"
                id="case-details-heading"
              >
                Case details
              </h2>
              <dl className="mt-4 divide-y divide-border border-t border-border">
                {details.map(([label, value]) => (
                  <div
                    key={label}
                    className="grid gap-x-6 py-3.5 leading-6 last:pb-0 sm:grid-cols-[13rem_minmax(0,1fr)]"
                  >
                    <dt className="text-[0.9375rem] text-muted-foreground">
                      {label}
                    </dt>
                    <dd className="whitespace-pre-wrap font-medium text-foreground wrap-anywhere">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
            <CaseStatusTimeline events={clinicalCase.timeline} />
          </div>
        </motion.div>
      )}
    </div>
  );
}
