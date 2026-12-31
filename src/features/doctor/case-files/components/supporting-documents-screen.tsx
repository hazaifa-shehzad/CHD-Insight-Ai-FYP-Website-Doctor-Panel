"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import {
  FiFileText,
  FiRefreshCw,
  FiUploadCloud,
  FiX,
} from "react-icons/fi";
import { toast } from "sonner";

import { buttonStyles } from "@/components/ui/button-styles";
import { controlStyles } from "@/components/ui/field-styles";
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
      {!readOnly ? (
        <div className="grid items-start gap-5 lg:grid-cols-[17rem_minmax(0,1fr)]">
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
              {categories.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <div
            {...dropzone.getRootProps()}
            className="flex cursor-pointer flex-col items-center gap-x-5 gap-y-4 rounded-xl border-2 border-dashed border-input bg-muted/30 p-6 text-center outline-none transition-colors hover:border-primary focus-visible:ring-2 focus-visible:ring-ring md:flex-row md:text-left"
          >
            <input {...dropzone.getInputProps()} />
            <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary-strong">
              <FiUploadCloud className="size-6" aria-hidden="true" />
            </span>
            <div className="md:flex-1">
              <h2 className="text-lg font-semibold text-foreground">
                Drag documents here
              </h2>
              <p className="mt-1 text-[0.9375rem] leading-6 text-muted-foreground">
                PDF, PNG or JPG, up to 10 MB each.
              </p>
            </div>
            <span className={buttonStyles.primary}>Choose files</span>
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
                      {
                        categories.find(
                          (item) => item.value === record.documentCategory,
                        )?.label
                      }
                      , {formatBytes(record.fileSize)}. Added by{" "}
                      {record.uploadedBy} on{" "}
                      {new Date(record.uploadedAt).toLocaleDateString()}.
                    </p>
                  </div>
                </div>
                <div className="-mx-3 flex flex-wrap lg:mx-0">
                  <button
                    type="button"
                    onClick={() => setPreview(record)}
                    className={buttonStyles.quiet}
                  >
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => void download(record)}
                    className={buttonStyles.quiet}
                  >
                    Download
                  </button>
                  {!readOnly && !record.readOnly ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setReplacement(record);
                          replaceInput.current?.click();
                        }}
                        className={buttonStyles.quiet}
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => void remove.mutateAsync(record.fileId)}
                        disabled={remove.isPending}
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
