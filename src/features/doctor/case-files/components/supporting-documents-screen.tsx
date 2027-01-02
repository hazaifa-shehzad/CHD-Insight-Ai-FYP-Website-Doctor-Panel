"use client";

import { useEffect, useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import { FiFileText, FiRefreshCw, FiUploadCloud } from "react-icons/fi";
import { toast } from "sonner";

import { buttonStyles } from "@/components/ui/button-styles";
import { controlStyles } from "@/components/ui/field-styles";
import { uncertainWrite } from "@/features/cases/utils/case-errors";
import { triggerReportDownload } from "@/features/reports/utils/report-download.utils";
import { RemoveFileDialog } from "@/features/ultrasound-images/components/remove-file-dialog";
import { UploadProgress } from "@/features/ultrasound-images/components/upload-progress";
import { caseFilesApi } from "../api/case-files.api";
import { fileError } from "../hooks/use-case-file-mutation";
import {
  useFindDocument,
  useRemoveSupportingDocument,
  useSaveSupportingDocument,
  useSupportingDocuments,
} from "../hooks/use-supporting-documents";
import { useUploadRequirements } from "../hooks/use-upload-requirements";
import {
  documentCategories,
  type CaseFileRecord,
  type SupportingDocumentCategory,
} from "../types/case-file.types";
import {
  acceptedExtensions,
  checkFileContent,
  fileChecksum,
  formatFileSize,
  formatNames,
} from "../utils/file-content";
import { UploadRulesNotice } from "./upload-rules-notice";

const getCategoryLabel = (category: SupportingDocumentCategory) =>
  documentCategories.find(({ value }) => value === category)?.label ??
  "Supporting document";

interface Running {
  label: string;
  progress: number;
}

export function SupportingDocumentsScreen({
  caseId,
  readOnly = false,
  statusMessage,
}: {
  caseId: string;
  readOnly?: boolean;
  statusMessage?: string;
}) {
  const query = useSupportingDocuments(caseId);
  const requirements = useUploadRequirements();
  const save = useSaveSupportingDocument(caseId);
  const findDocument = useFindDocument(caseId);
  const removal = useRemoveSupportingDocument(caseId);
  const [category, setCategory] =
    useState<SupportingDocumentCategory>("CLINICAL_REPORT");
  const [title, setTitle] = useState("");
  const [running, setRunning] = useState<Running | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [removing, setRemoving] = useState<CaseFileRecord | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);
  const replaceTarget = useRef<CaseFileRecord | null>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const leaving = useRef(new AbortController());
  const records = query.data ?? [];

  useEffect(() => {
    const controller = new AbortController();
    leaving.current = controller;
    return () => controller.abort();
  }, []);

  const mimeTypes = requirements.data?.allowedDocumentMimeTypes;
  const maximumBytes = requirements.data?.maximumDocumentSizeBytes;
  const rules = mimeTypes && maximumBytes ? { mimeTypes, maximumBytes } : null;
  const accept = rules ? acceptedExtensions(rules.mimeTypes) : [];
  const locked = readOnly || !rules || !query.isSuccess || Boolean(running);

  /** Returns what went wrong, or nothing when the document is saved. */
  async function saveFile(
    file: File,
    displayTitle: string,
    label: string,
    known: Set<string>,
    target?: CaseFileRecord,
  ): Promise<string | undefined> {
    if (!rules) return;
    const signal = leaving.current.signal;
    setRunning({ label, progress: 0 });
    const invalid = await checkFileContent(
      file,
      rules.mimeTypes,
      rules.maximumBytes,
    );
    if (invalid) return invalid;
    const checksum = await fileChecksum(file);
    if (checksum && known.has(checksum))
      return "This document is already on this case.";
    try {
      await save.mutateAsync({
        fileId: target?.fileId,
        file,
        displayTitle,
        documentCategory: target?.documentCategory ?? category,
        signal,
        onProgress: (progress) => setRunning({ label, progress }),
      });
    } catch (error) {
      if (!uncertainWrite(error)) return fileError(error);
      const found = signal.aborted ? "unknown" : await findDocument(checksum);
      if (found === "absent")
        return "The upload did not finish and the document is not on this case. You can try again.";
      if (found === "unknown")
        return "The upload could not be confirmed. Check the list below before you try again.";
    }
    if (checksum) known.add(checksum);
  }

  // One request at a time. A refused file does not stop the others.
  async function saveFiles(files: File[], target?: CaseFileRecord) {
    if (locked || !files.length) return;
    setErrors([]);
    const known = new Set(records.flatMap(({ checksum }) => checksum ?? []));
    // The name on the doctor's device can hold a patient's name, so it is never the title.
    const baseTitle =
      target?.displayTitle ?? (title.trim() || getCategoryLabel(category));
    const failed: string[] = [];
    let saved = 0;
    for (const [index, file] of files.entries()) {
      if (leaving.current.signal.aborted) return;
      const problem = await saveFile(
        file,
        files.length > 1 ? `${baseTitle} (${index + 1})` : baseTitle,
        files.length > 1
          ? `Uploading document ${index + 1} of ${files.length}`
          : "Uploading document",
        known,
        target,
      );
      if (problem) failed.push(`${file.name}: ${problem}`);
      else saved++;
    }
    setRunning(null);
    setErrors(failed);
    if (!saved) return;
    if (!target) setTitle("");
    toast.success(
      target
        ? "Document replaced."
        : saved === 1
          ? "Document saved."
          : `${saved} documents saved.`,
    );
  }

  const dropzone = useDropzone({
    multiple: true,
    disabled: locked,
    onDrop: (files) => void saveFiles(files),
  });

  const download = async (record: CaseFileRecord) => {
    const signal = leaving.current.signal;
    setDownloading(record.fileId);
    try {
      const blob = await caseFilesApi.downloadSupportingDocument(
        record,
        signal,
      );
      if (!signal.aborted)
        triggerReportDownload({ blob, filename: record.originalFilename });
    } catch (error) {
      if (!signal.aborted)
        toast.error("Document not downloaded", {
          description:
            error instanceof Error ? error.message : "Please try again.",
        });
    } finally {
      setDownloading(null);
    }
  };

  const confirmRemove = () => {
    if (!removing) return;
    removal.mutate(removing.fileId, {
      onSuccess: () => toast.success("Document removed from this case."),
      onError: (error) =>
        toast.error("Document not removed", { description: fileError(error) }),
      onSettled: () => setRemoving(null),
    });
  };

  return (
    <section className="space-y-6">
      {readOnly && statusMessage ? (
        <p className="rounded-lg bg-amber-50 px-4 py-3 text-[0.9375rem] leading-6 text-amber-900">
          {statusMessage}
        </p>
      ) : null}
      <p className="text-[0.9375rem] leading-6 text-muted-foreground">
        These files are for your own reference. They are never sent to the AI
        analysis.
      </p>
      {!readOnly && !rules ? (
        <UploadRulesNotice
          loading={requirements.isFetching}
          onRetry={() => void requirements.refetch()}
        />
      ) : null}
      {!readOnly && rules ? (
        <div className="grid items-start gap-5 lg:grid-cols-[17rem_minmax(0,1fr)]">
          <div className="space-y-4">
            <label className="block">
              <span className="mb-2 block text-[0.9375rem] font-semibold text-foreground">
                Type of document
              </span>
              <select
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value as SupportingDocumentCategory)
                }
                className={`h-12 ${controlStyles}`}
              >
                {documentCategories.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-2 block text-[0.9375rem] font-semibold text-foreground">
                Title (optional)
              </span>
              <input
                type="text"
                value={title}
                maxLength={200}
                onChange={(event) => setTitle(event.target.value)}
                placeholder={getCategoryLabel(category)}
                aria-describedby="document-title-help"
                className={`h-12 ${controlStyles}`}
              />
              <span
                id="document-title-help"
                className="mt-1.5 block text-sm leading-6 text-muted-foreground"
              >
                Don&apos;t include a patient&apos;s name or ID.
              </span>
            </label>
          </div>
          <div
            {...dropzone.getRootProps()}
            aria-disabled={locked}
            className="flex cursor-pointer aria-disabled:cursor-not-allowed aria-disabled:opacity-60 flex-col items-center gap-x-5 gap-y-4 rounded-xl border-2 border-dashed border-input bg-muted/30 p-6 text-center outline-none transition-colors hover:border-primary focus-visible:ring-2 focus-visible:ring-ring md:flex-row md:text-left"
          >
            <input
              {...dropzone.getInputProps({ accept: accept.join() })}
              aria-label="Choose supporting documents"
            />
            <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary-strong">
              <FiUploadCloud className="size-6" aria-hidden="true" />
            </span>
            <div className="md:flex-1">
              <h2 className="text-lg font-semibold text-foreground">
                Drag documents here
              </h2>
              <p className="mt-1 text-[0.9375rem] leading-6 text-muted-foreground">
                {formatNames(rules.mimeTypes)}, up to{" "}
                {formatFileSize(rules.maximumBytes)} each.
              </p>
            </div>
            <span className={buttonStyles.primary}>Choose files</span>
          </div>
        </div>
      ) : null}

      {running ? (
        <UploadProgress progress={running.progress} label={running.label} />
      ) : null}
      {errors.length > 0 ? (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4"
        >
          <p className="font-semibold text-foreground">
            {errors.length === 1
              ? "One document was not saved"
              : `${errors.length} documents were not saved`}
          </p>
          <ul className="mt-2 space-y-1.5 text-[0.9375rem] leading-6 text-muted-foreground">
            {errors.map((error, index) => (
              <li key={index} className="break-words">
                {error}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {query.isPending ? (
        <div className="h-36 animate-pulse rounded-xl bg-muted" />
      ) : null}
      {query.isError ? (
        <div className="rounded-xl border border-destructive/25 bg-destructive/5 p-5 text-center">
          <p className="font-semibold">Documents could not be loaded.</p>
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-4 text-sm font-semibold"
          >
            <FiRefreshCw aria-hidden="true" /> Retry
          </button>
        </div>
      ) : null}
      {query.isSuccess && records.length === 0 && readOnly ? (
        <p className="text-[0.9375rem] text-muted-foreground">
          No documents were added to this case.
        </p>
      ) : null}
      {records.length > 0 ? (
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Documents in this case
          </h2>
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {records.map((record) => (
              <li
                key={record.fileId}
                className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center"
              >
                <div className="flex min-w-0 flex-1 gap-3">
                  <FiFileText
                    className="mt-1 size-5 shrink-0 text-primary-strong"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">
                      {record.displayTitle}
                    </p>
                    <p className="text-sm leading-6 text-muted-foreground">
                      {getCategoryLabel(record.documentCategory)},{" "}
                      {formatFileSize(record.fileSize)}. Added on{" "}
                      {new Date(record.uploadedAt).toLocaleDateString()}.
                    </p>
                  </div>
                </div>
                <div className="-mx-3 flex flex-wrap lg:mx-0">
                  <button
                    type="button"
                    disabled={downloading !== null}
                    onClick={() => void download(record)}
                    aria-label={`Download ${record.displayTitle}`}
                    className={buttonStyles.quiet}
                  >
                    {downloading === record.fileId
                      ? "Downloading…"
                      : "Download"}
                  </button>
                  {!readOnly && !record.readOnly ? (
                    <>
                      <button
                        type="button"
                        disabled={locked || removal.isPending}
                        aria-label={`Replace ${record.displayTitle}`}
                        onClick={() => {
                          replaceTarget.current = record;
                          replaceInput.current?.click();
                        }}
                        className={buttonStyles.quiet}
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => setRemoving(record)}
                        disabled={Boolean(running) || removal.isPending}
                        aria-label={`Remove ${record.displayTitle}`}
                        className={buttonStyles.quietDanger}
                      >
                        Remove
                      </button>
                    </>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <input
        ref={replaceInput}
        hidden
        type="file"
        aria-label="Choose a replacement document"
        accept={accept.join()}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file && replaceTarget.current)
            void saveFiles([file], replaceTarget.current);
          event.currentTarget.value = "";
        }}
      />

      <RemoveFileDialog
        kind="document"
        title="Remove this document?"
        description={
          removing
            ? `“${removing.displayTitle}” will no longer be listed on this case.`
            : ""
        }
        open={Boolean(removing)}
        isRemoving={removal.isPending}
        onOpenChange={(open) => {
          if (!open && !removal.isPending) setRemoving(null);
        }}
        onConfirm={confirmRemove}
      />
    </section>
  );
}
