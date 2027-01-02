"use client";

import { useIsMutating } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState, type KeyboardEvent } from "react";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";

import { buttonStyles } from "@/components/ui/button-styles";
import { CaseActionBar } from "@/features/cases/components/case-action-bar";
import { CasePageHeader } from "@/features/cases/components/case-page-header";
import { CASE_ROUTES } from "@/features/cases/constants/case.constants";
import { useCase } from "@/features/cases/hooks/use-case";
import { getCasePermissions } from "@/features/cases/utils/case-permissions";
import { UltrasoundImagesScreen } from "@/features/doctor/ultrasound-images/components/ultrasound-images-screen";
import { useUltrasoundImages } from "@/features/doctor/ultrasound-images/hooks/use-ultrasound-images";
import { isImageEligibleForAnalysis } from "@/features/doctor/ultrasound-images/utils/is-image-eligible-for-analysis";
import { caseFileMutationKey } from "../hooks/use-case-file-mutation";
import { SupportingDocumentsScreen } from "./supporting-documents-screen";

type UploadTab = "images" | "documents";

const TABS: ReadonlyArray<{ id: UploadTab; label: string; note: string }> = [
  { id: "images", label: "Ultrasound images", note: "Required" },
  { id: "documents", label: "Supporting documents", note: "Optional" },
];

export function UploadsScreen({
  caseId,
  initialTab = "images",
}: {
  caseId: string;
  initialTab?: UploadTab;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isWorkflow = searchParams.get("workflow") === "1";
  const [tab, setTab] = useState<UploadTab>(initialTab);
  const tabRefs = useRef<Partial<Record<UploadTab, HTMLButtonElement | null>>>(
    {},
  );
  const images = useUltrasoundImages(caseId);
  const caseQuery = useCase(caseId);
  const permissions = caseQuery.data
    ? getCasePermissions(caseQuery.data)
    : null;
  const saving =
    useIsMutating({ mutationKey: caseFileMutationKey(caseId) }) > 0;
  const records = images.data ?? [];
  const waiting = records.filter(
    (image) => !isImageEligibleForAnalysis(image),
  ).length;

  const hint = saving
    ? "Wait for the current change to finish."
    : images.isPending
      ? "Loading images…"
      : images.isError
        ? "The saved images could not be loaded."
        : records.length === 0
          ? "Add at least one ultrasound image to continue."
          : waiting > 0
            ? `${waiting} image${waiting === 1 ? " is" : "s are"} not ready for analysis yet.`
            : "Next, check the whole case before you run the analysis.";

  const moveBetweenTabs = (event: KeyboardEvent) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next: UploadTab = tab === "images" ? "documents" : "images";
    setTab(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="min-w-0 space-y-6">
      <CasePageHeader
        title="Uploads"
        description="Add the ultrasound images for the AI analysis. You can also attach reports for your own reference."
        caseReference={caseQuery.data?.caseReference}
      />

      <section className="rounded-xl border border-border bg-card shadow-sm">
        <div
          role="tablist"
          aria-label="Type of upload"
          onKeyDown={moveBetweenTabs}
          className="flex border-b border-border px-2 sm:px-5"
        >
          {TABS.map(({ id, label, note }) => (
            <button
              key={id}
              ref={(node) => {
                tabRefs.current[id] = node;
              }}
              type="button"
              role="tab"
              id={`uploads-tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`uploads-panel-${id}`}
              tabIndex={tab === id ? 0 : -1}
              onClick={() => setTab(id)}
              className={`-mb-px flex flex-1 flex-col items-start border-b-[3px] px-3 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:flex-none ${
                tab === id
                  ? "border-primary text-primary-strong"
                  : "border-transparent text-foreground hover:border-input"
              }`}
            >
              <span className="font-semibold leading-snug">{label}</span>
              <span className="text-sm text-muted-foreground">{note}</span>
            </button>
          ))}
        </div>

        {/* Both stay mounted, so an upload continues when the other tab is opened. */}
        <div
          role="tabpanel"
          id="uploads-panel-images"
          aria-labelledby="uploads-tab-images"
          hidden={tab !== "images"}
          className="p-5 sm:p-7"
        >
          <UltrasoundImagesScreen
            caseId={caseId}
            readOnly={!permissions?.canChangeUltrasoundImages}
            statusMessage={permissions?.message}
          />
        </div>
        <div
          role="tabpanel"
          id="uploads-panel-documents"
          aria-labelledby="uploads-tab-documents"
          hidden={tab !== "documents"}
          className="p-5 sm:p-7"
        >
          <SupportingDocumentsScreen
            caseId={caseId}
            readOnly={!permissions?.canChangeSupportingDocuments}
            statusMessage={permissions?.message}
          />
        </div>
      </section>

      <CaseActionBar
        hint={hint}
        back={
          <button
            type="button"
            onClick={() =>
              router.push(
                isWorkflow
                  ? CASE_ROUTES.workflow.clinicalData(caseId)
                  : `${CASE_ROUTES.details(caseId)}/clinical-data`,
              )
            }
            className={buttonStyles.quiet}
          >
            <FiArrowLeft aria-hidden="true" /> Back to clinical data
          </button>
        }
      >
        {permissions?.canChangeUltrasoundImages ||
        permissions?.canChangeSupportingDocuments ? (
          <button
            type="button"
            disabled={saving}
            onClick={() => router.push(CASE_ROUTES.details(caseId))}
            className={`${buttonStyles.secondary} h-12`}
          >
            Finish later
          </button>
        ) : null}
        <button
          type="button"
          disabled={records.length < 1 || images.isFetching || saving}
          onClick={() =>
            router.push(
              isWorkflow
                ? CASE_ROUTES.workflow.review(caseId)
                : `${CASE_ROUTES.details(caseId)}/review`,
            )
          }
          className={`${buttonStyles.primary} h-12`}
        >
          Continue to review <FiArrowRight aria-hidden="true" />
        </button>
      </CaseActionBar>
    </div>
  );
}
