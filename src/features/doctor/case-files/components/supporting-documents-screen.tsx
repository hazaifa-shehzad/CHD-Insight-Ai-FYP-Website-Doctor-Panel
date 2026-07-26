"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import {
  FiDownload,
  FiEye,
  FiFileText,
  FiRefreshCw,
  FiTrash2,
  FiUploadCloud,
  FiX,
} from "react-icons/fi";
import { toast } from "sonner";

import { caseFilesApi } from "../api/case-files.api";
import {
  useRemoveSupportingDocument,
  useReplaceSupportingDocument,
  useSupportingDocuments,
  useUploadSupportingDocument,
} from "../hooks/use-supporting-documents";
import type {
  CaseFileRecord,
  SupportingDocumentCategory,
} from "../types/case-file.types";

const categories: Array<{ value: SupportingDocumentCategory; label: string }> =
  [
    { value: "REFERRAL_REPORT", label: "Referral report" },
    {
      value: "PREVIOUS_ULTRASOUND_REPORT",
      label: "Previous ultrasound report",
    },
    { value: "CLINICAL_REPORT", label: "Clinical report" },
    { value: "LABORATORY_REPORT", label: "Laboratory report" },
    { value: "OTHER", label: "Other supporting document" },
  ];
const allowedTypes = ["application/pdf", "image/png", "image/jpeg"];
const maxSize = 10 * 1024 * 1024;

const formatBytes = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

async function validateDocument(file: File): Promise<string | null> {
  if (file.size === 0) return "Empty files cannot be uploaded.";
  if (file.size > maxSize) return "Files must be 10 MB or smaller.";
  if (!allowedTypes.includes(file.type)) return "Use PDF, PNG, JPG, or JPEG.";
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (
    (file.type === "application/pdf" && extension !== "pdf") ||
    (file.type === "image/png" && extension !== "png") ||
    (file.type === "image/jpeg" && !["jpg", "jpeg"].includes(extension ?? ""))
  ) {
    return "The filename extension does not match the file content type.";
  }
  const signature = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  const isPdf =
    signature[0] === 0x25 &&
    signature[1] === 0x50 &&
    signature[2] === 0x44 &&
    signature[3] === 0x46;
  const isPng =
    signature[0] === 0x89 && signature[1] === 0x50 && signature[2] === 0x4e;
  const isJpeg = signature[0] === 0xff && signature[1] === 0xd8;
  return isPdf || isPng || isJpeg
    ? null
    : "The selected file is corrupted or its contents do not match its type.";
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
  const upload = useUploadSupportingDocument(caseId);
  const replace = useReplaceSupportingDocument(caseId);
  const remove = useRemoveSupportingDocument(caseId);
  const [category, setCategory] =
    useState<SupportingDocumentCategory>("CLINICAL_REPORT");
  const [preview, setPreview] = useState<CaseFileRecord | null>(null);
  const [replacement, setReplacement] = useState<CaseFileRecord | null>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const records = query.data ?? [];

  const processFile = async (file: File, target?: CaseFileRecord) => {
    const error = await validateDocument(file);
    if (error) {
      toast.error("Document rejected", { description: error });
      return;
    }
    const duplicate = records.some(
      (item) =>
        item.fileId !== target?.fileId &&
        item.originalFilename.toLowerCase() === file.name.toLowerCase() &&
        item.fileSize === file.size,
    );
    if (duplicate) {
      toast.error("Duplicate document", {
        description: "This filename and file size are already attached.",
      });
      return;
    }
    const input = {
      file,
      displayTitle: file.name.replace(/\.[^.]+$/, ""),
      documentCategory: target?.documentCategory ?? category,
    };
    try {
      if (target) {
        await replace.mutateAsync({ fileId: target.fileId, input });
        toast.success("Document replaced");
      } else {
        await upload.mutateAsync(input);
        toast.success("Supporting document uploaded");
      }
    } catch {
      toast.error("Document upload failed");
    } finally {
      setReplacement(null);
    }
  };

  const dropzone = useDropzone({
    multiple: true,
    maxSize,
    accept: {
      "application/pdf": [".pdf"],
      "image/png": [".png"],
      "image/jpeg": [".jpg", ".jpeg"],
    },
    onDrop: (files) => void Promise.all(files.map((file) => processFile(file))),
  });

  const download = async (record: CaseFileRecord) => {
    try {
      const blob = await caseFilesApi.downloadSupportingDocument(record);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = record.originalFilename.replace(/[^\w.-]+/g, "-");
      anchor.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Document download failed");
    }
  };

  return (
    <section className="space-y-5">
      <header>
        <p className="text-sm font-semibold text-primary">
          Optional attachment
        </p>
        <h2 className="mt-1 text-xl font-semibold text-foreground">
          Supporting Clinical Documents — For Clinical Reference
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          PDF and image attachments remain clinical references and are never
          included in the AI analysis request.
        </p>
      </header>

      {readOnly && statusMessage ? (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
          {statusMessage}
        </div>
      ) : null}
      {!readOnly ? (
      <div className="grid gap-3 sm:grid-cols-[14rem_1fr]">
        <label className="grid gap-1.5 text-sm font-semibold">
          Document category
          <select
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as SupportingDocumentCategory)
            }
            className="h-11 rounded-lg border border-input bg-background px-3 font-normal outline-none focus:ring-2 focus:ring-ring"
          >
            {categories.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <div
          {...dropzone.getRootProps()}
          className="flex min-h-28 cursor-pointer items-center justify-center rounded-xl border border-dashed border-primary/35 bg-primary/5 p-5 text-center outline-none focus:ring-2 focus:ring-ring"
        >
          <input {...dropzone.getInputProps()} />
          <div>
            <FiUploadCloud
              className="mx-auto size-6 text-primary"
              aria-hidden="true"
            />
            <p className="mt-2 text-sm font-semibold">
              Drop documents or browse files
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              PDF, PNG, JPG, JPEG · 10 MB maximum
            </p>
          </div>
        </div>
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
      {query.isSuccess && records.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center">
          <FiFileText
            className="mx-auto size-7 text-muted-foreground"
            aria-hidden="true"
          />
          <p className="mt-3 font-semibold">No supporting documents attached</p>
          <p className="mt-1 text-sm text-muted-foreground">
            This step is optional.
          </p>
        </div>
      ) : null}
      {records.length > 0 ? (
        <div className="grid gap-3">
          {records.map((record) => (
            <article
              key={record.fileId}
              className="grid gap-4 rounded-xl border border-border bg-card p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold">{record.displayTitle}</p>
                <p className="mt-1 truncate text-sm text-muted-foreground">
                  {record.originalFilename} · {record.mimeType} ·{" "}
                  {formatBytes(record.fileSize)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {
                    categories.find(
                      (item) => item.value === record.documentCategory,
                    )?.label
                  }{" "}
                  · Uploaded by {record.uploadedBy} on{" "}
                  {new Date(record.uploadedAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setPreview(record)}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm font-semibold"
                >
                  <FiEye aria-hidden="true" /> Preview
                </button>
                <button
                  type="button"
                  onClick={() => void download(record)}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm font-semibold"
                >
                  <FiDownload aria-hidden="true" /> Download
                </button>
                {!readOnly && !record.readOnly ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setReplacement(record);
                        replaceInput.current?.click();
                      }}
                      className="inline-flex min-h-10 items-center rounded-lg border border-border px-3 text-sm font-semibold"
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      onClick={() => void remove.mutateAsync(record.fileId)}
                      disabled={remove.isPending}
                      className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-destructive/30 px-3 text-sm font-semibold text-destructive"
                    >
                      <FiTrash2 aria-hidden="true" /> Remove
                    </button>
                  </>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      ) : null}

      <input
        ref={replaceInput}
        hidden
        type="file"
        accept=".pdf,.png,.jpg,.jpeg"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file && replacement) void processFile(file, replacement);
          event.currentTarget.value = "";
        }}
      />

      <Dialog.Root
        open={Boolean(preview)}
        onOpenChange={(open) => !open && setPreview(null)}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/60" />
          <Dialog.Content className="fixed inset-x-3 bottom-3 top-3 z-50 flex flex-col rounded-xl border border-border bg-background p-4 shadow-2xl sm:inset-8">
            <div className="flex items-center justify-between gap-4">
              <Dialog.Title className="truncate font-semibold">
                {preview?.displayTitle}
              </Dialog.Title>
              <Dialog.Close
                className="grid size-10 place-items-center rounded-lg border border-border"
                aria-label="Close preview"
              >
                <FiX aria-hidden="true" />
              </Dialog.Close>
            </div>
            {preview?.previewUrl ? (
              preview.mimeType === "application/pdf" ? (
                <iframe
                  title={preview.displayTitle}
                  src={preview.previewUrl}
                  className="mt-4 min-h-0 flex-1 rounded-lg border border-border"
                />
              ) : (
                <div className="mt-4 grid min-h-0 flex-1 place-items-center overflow-auto rounded-lg bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={preview.previewUrl}
                    alt={preview.displayTitle}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              )
            ) : (
              <p className="m-auto text-sm text-muted-foreground">
                Preview is available through the authorized backend.
              </p>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
