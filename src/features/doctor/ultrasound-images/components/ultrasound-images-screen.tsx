"use client";

import { useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  LuArrowRight,
  LuImages,
  LuRefreshCw,
  LuShieldCheck,
} from "react-icons/lu";
import { ImageUploadCard } from "@/features/ultrasound-images/components/image-upload-card";
import { ImageValidationErrors } from "@/features/ultrasound-images/components/image-validation-errors";
import { RemoveImageDialog } from "@/features/ultrasound-images/components/remove-image-dialog";
import { ReplaceImageDialog } from "@/features/ultrasound-images/components/replace-image-dialog";
import { SupportedFormatsInfo } from "@/features/ultrasound-images/components/supported-formats-info";
import { UltrasoundDropzone } from "@/features/ultrasound-images/components/ultrasound-dropzone";
import { UltrasoundImageViewer } from "@/features/ultrasound-images/components/ultrasound-image-viewer";
import { UltrasoundImagesSkeleton } from "@/features/ultrasound-images/components/ultrasound-images-skeleton";
import { UploadedImagesGrid } from "@/features/ultrasound-images/components/uploaded-images-grid";
import { UPLOAD_REQUIREMENTS } from "@/features/ultrasound-images/constants/upload.constants";
import { ultrasoundImagesApi } from "@/features/ultrasound-images/api/ultrasound-images.api";
import { ultrasoundImagesQueryKey } from "@/features/doctor/ultrasound-images/hooks/use-ultrasound-images";
import { useRemoveUltrasoundImage } from "@/features/ultrasound-images/hooks/use-remove-ultrasound-image";
import { useUltrasoundImages } from "@/features/ultrasound-images/hooks/use-ultrasound-images";
import { useUploadUltrasoundImage } from "@/features/ultrasound-images/hooks/use-upload-ultrasound-image";
import type {
  PendingUltrasoundImage,
  UltrasoundImageRecord,
  UltrasoundImageValidationError,
} from "@/features/ultrasound-images/types/ultrasound-image.types";
import { createImagePreview } from "@/features/ultrasound-images/utils/create-image-preview";
import { revokeImagePreview } from "@/features/ultrasound-images/utils/revoke-image-preview";
import { validateUltrasoundImage } from "@/features/ultrasound-images/utils/validate-ultrasound-image";

interface UltrasoundImagesScreenProps {
  caseId: string;
  caseReference?: string;
  onContinue?: () => void;
  readOnly?: boolean;
  statusMessage?: string;
}

export function UltrasoundImagesScreen({
  caseId,
  caseReference,
  onContinue,
  readOnly = false,
  statusMessage,
}: UltrasoundImagesScreenProps) {
  const imagesQuery = useUltrasoundImages(caseId);
  const queryClient = useQueryClient();
  const uploadMutation = useUploadUltrasoundImage(caseId);
  const removeMutation = useRemoveUltrasoundImage(caseId);
  const [pendingImages, setPendingImages] = useState<PendingUltrasoundImage[]>(
    [],
  );
  const [selectionErrors, setSelectionErrors] = useState<
    UltrasoundImageValidationError[]
  >([]);
  const [viewerImage, setViewerImage] = useState<UltrasoundImageRecord | null>(
    null,
  );
  const [removeImage, setRemoveImage] = useState<UltrasoundImageRecord | null>(
    null,
  );
  const [replaceImage, setReplaceImage] =
    useState<UltrasoundImageRecord | null>(null);
  const uploadControllers = useRef(new Map<string, AbortController>());

  const uploadedImages = useMemo(() => imagesQuery.data?.data ?? [], [imagesQuery.data?.data]);
  const occupiedPendingSlots = pendingImages.filter(
    (item) => item.errors.length === 0,
  ).length;
  const remainingSlots = Math.max(
    0,
    UPLOAD_REQUIREMENTS.maximumImages - uploadedImages.length - occupiedPendingSlots,
  );
  const isUploading = pendingImages.some(
    (item) => item.status === "validating" || item.status === "uploading",
  );

  const readinessLabel = useMemo(() => {
    if (isUploading) return "Uploads in progress";
    if (uploadedImages.length === 0) return "At least one image is required";
    const confirmed = uploadedImages.filter((image) => ["CLINICIAN_CONFIRMED", "BACKEND_VALIDATED"].includes(image.clinicalValidationStatus)).length;
    return `${confirmed} clinically confirmed image${confirmed === 1 ? "" : "s"} ready`;
  }, [isUploading, uploadedImages]);

  const updatePendingImage = (
    clientId: string,
    updates: Partial<PendingUltrasoundImage>,
  ) => {
    setPendingImages((current) =>
      current.map((item) =>
        item.clientId === clientId ? { ...item, ...updates } : item,
      ),
    );
  };

  const removePendingImage = (clientId: string) => {
    uploadControllers.current.get(clientId)?.abort();
    uploadControllers.current.delete(clientId);
    setPendingImages((current) => {
      const item = current.find((candidate) => candidate.clientId === clientId);
      revokeImagePreview(item?.previewUrl);
      return current.filter((candidate) => candidate.clientId !== clientId);
    });
  };

  const uploadPreparedImage = async (
    clientId: string,
    file: File,
    previewUrl: string,
    width: number,
    height: number,
  ) => {
    const controller = new AbortController();
    uploadControllers.current.set(clientId, controller);
    updatePendingImage(clientId, {
      previewUrl,
      width,
      height,
      status: "uploading",
      progress: 0,
      errors: [],
    });

    try {
      await uploadMutation.mutateAsync({
        file,
        signal: controller.signal,
        onProgress: (progress) => updatePendingImage(clientId, { progress }),
      });
      uploadControllers.current.delete(clientId);
      removePendingImage(clientId);
    } catch {
      if (controller.signal.aborted) {
        removePendingImage(clientId);
        return;
      }
      uploadControllers.current.delete(clientId);
      updatePendingImage(clientId, {
        status: "error",
        progress: 0,
        errors: [],
      });
    }
  };

  const prepareImage = async (file: File) => {
    const clientId = crypto.randomUUID();
    const pendingItem: PendingUltrasoundImage = {
      clientId,
      file,
      previewUrl: "",
      status: "validating",
      progress: 0,
      errors: [],
    };
    setPendingImages((current) => [...current, pendingItem]);

    const validation = await validateUltrasoundImage(file);
    if (!validation.isValid || !validation.width || !validation.height) {
      updatePendingImage(clientId, {
        status: "error",
        errors: validation.errors,
        width: validation.width,
        height: validation.height,
      });
      return;
    }

    try {
      const preview = await createImagePreview(file);
      await uploadPreparedImage(
        clientId,
        file,
        preview.url,
        preview.width,
        preview.height,
      );
    } catch {
      updatePendingImage(clientId, {
        status: "error",
        errors: [
          {
            code: "unreadable_image",
            fileName: file.name,
            message: "The image preview could not be prepared.",
          },
        ],
      });
    }
  };

  const handleFilesSelected = (files: File[]) => {
    setSelectionErrors([]);
    const knownFiles = new Set([
      ...uploadedImages.map(
        (image) => `${image.displayName.toLowerCase()}:${image.sizeBytes}`,
      ),
      ...pendingImages.map(
        (image) => `${image.file.name.toLowerCase()}:${image.file.size}`,
      ),
    ]);
    const uniqueFiles = files.filter((file) => {
      const key = `${file.name.toLowerCase()}:${file.size}`;
      if (knownFiles.has(key)) return false;
      knownFiles.add(key);
      return true;
    });
    const duplicates = files.filter((file) => !uniqueFiles.includes(file));
    const acceptedFiles = uniqueFiles.slice(0, remainingSlots);
    const rejectedFiles = uniqueFiles.slice(remainingSlots);

    if (rejectedFiles.length > 0) {
      setSelectionErrors([
        ...duplicates.map((file) => ({
          code: "duplicate_file" as const,
          fileName: file.name,
          message: "This image is already selected or uploaded.",
        })),
        ...rejectedFiles.map((file) => ({
          code: "image_limit_exceeded" as const,
          fileName: file.name,
          message: `This case supports up to ${UPLOAD_REQUIREMENTS.maximumImages} ultrasound images.`,
        })),
      ]);
    } else if (duplicates.length > 0) {
      setSelectionErrors(
        duplicates.map((file) => ({
          code: "duplicate_file",
          fileName: file.name,
          message: "This image is already selected or uploaded.",
        })),
      );
    }

    acceptedFiles.forEach((file) => void prepareImage(file));
  };

  const retryUpload = (item: PendingUltrasoundImage) => {
    if (!item.previewUrl || !item.width || !item.height) return;
    void uploadPreparedImage(
      item.clientId,
      item.file,
      item.previewUrl,
      item.width,
      item.height,
    );
  };

  const confirmRemove = () => {
    if (!removeImage) return;
    removeMutation.mutate(removeImage.id, {
      onSuccess: () => setRemoveImage(null),
    });
  };

  const confirmImage = async (
    image: UltrasoundImageRecord,
    input: Parameters<typeof ultrasoundImagesApi.confirm>[2],
  ) => {
    await ultrasoundImagesApi.confirm(caseId, image.id, input);
    await queryClient.invalidateQueries({ queryKey: ultrasoundImagesQueryKey(caseId) });
  };

  return (
    <main className="min-w-0 space-y-6">
      <header className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">
              Visual model input
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Prenatal ultrasound images
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
              Add clear fetal echocardiography frames for the authorized case.
              Files are checked for format, content, readability, size, and
              minimum dimensions before upload.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {caseReference ? (
              <div className="rounded-lg border border-border bg-muted/50 px-3 py-2 text-sm">
                <span className="block text-xs font-medium text-muted-foreground">
                  Case reference
                </span>
                <span className="font-semibold text-foreground">
                  {caseReference}
                </span>
              </div>
            ) : null}
            <div className="rounded-lg border border-border bg-muted/50 px-3 py-2 text-sm">
              <span className="block text-xs font-medium text-muted-foreground">
                Upload status
              </span>
              <span className="font-semibold text-foreground">
                {readinessLabel}
              </span>
            </div>
          </div>
        </div>
        <div className="mt-5 flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4">
          <LuShieldCheck
            className="mt-0.5 size-5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <p className="text-sm leading-6 text-muted-foreground">
            Use anonymized research or demonstration images only. Access must
            remain protected through the application backend; original filenames
            are display labels, not storage paths.
          </p>
        </div>
      </header>

      {readOnly && statusMessage ? (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
          {statusMessage}
        </div>
      ) : null}
      <SupportedFormatsInfo />
      <ImageValidationErrors
        errors={selectionErrors}
        onDismiss={() => setSelectionErrors([])}
      />

      {!readOnly ? <UltrasoundDropzone
        remainingSlots={remainingSlots}
        disabled={imagesQuery.isLoading}
        onFilesSelected={handleFilesSelected}
      /> : null}

      {pendingImages.length > 0 ? (
        <section aria-labelledby="pending-uploads-title" className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2
                id="pending-uploads-title"
                className="text-lg font-semibold text-foreground"
              >
                Pending uploads
              </h2>
              <p className="text-sm text-muted-foreground">
                Validation and transfer progress for this browser session.
              </p>
            </div>
            <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
              {pendingImages.length}
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {pendingImages.map((item) => (
              <ImageUploadCard
                key={item.clientId}
                item={item}
                onDismiss={() => removePendingImage(item.clientId)}
                onRetry={() => retryUpload(item)}
              />
            ))}
          </div>
        </section>
      ) : null}

      <section aria-labelledby="uploaded-images-title" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="uploaded-images-title"
              className="flex items-center gap-2 text-lg font-semibold text-foreground"
            >
              <LuImages className="size-5 text-primary" aria-hidden="true" />
              Case images
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Preview, replace, or remove images while the case remains
              editable.
            </p>
          </div>
          <span className="text-sm font-medium text-muted-foreground">
            {uploadedImages.length} of {UPLOAD_REQUIREMENTS.maximumImages} uploaded
          </span>
        </div>

        {imagesQuery.isLoading ? <UltrasoundImagesSkeleton /> : null}

        {imagesQuery.isError ? (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
            <h3 className="text-base font-semibold text-foreground">
              Images could not be loaded
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Check the connection and confirm that this case is available to
              your account.
            </p>
            <button
              type="button"
              onClick={() => imagesQuery.refetch()}
              className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              <LuRefreshCw className="size-4" aria-hidden="true" />
              Try again
            </button>
          </div>
        ) : null}

        {imagesQuery.isSuccess ? (
          <UploadedImagesGrid
            images={uploadedImages}
            onView={setViewerImage}
            onReplace={setReplaceImage}
            onRemove={setRemoveImage}
            onConfirm={(image, input) => void confirmImage(image, input)}
            readOnly={readOnly}
          />
        ) : null}
      </section>

      {onContinue ? (
        <div className="sticky bottom-3 z-10 flex flex-col gap-3 rounded-xl border border-border bg-background/95 p-3 shadow-lg backdrop-blur supports-[backdrop-filter]:bg-background/85 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-muted-foreground">
              Continue when at least one supported image is technically valid,
              clinically confirmed, and all uploads have finished.
          </p>
          <button
            type="button"
            onClick={onContinue}
            disabled={uploadedImages.length === 0 || isUploading}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Continue to analysis
            <LuArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <UltrasoundImageViewer
        image={viewerImage}
        open={Boolean(viewerImage)}
        onOpenChange={(open) => {
          if (!open) setViewerImage(null);
        }}
      />
      <RemoveImageDialog
        image={removeImage}
        open={Boolean(removeImage)}
        isRemoving={removeMutation.isPending}
        onOpenChange={(open) => {
          if (!open && !removeMutation.isPending) setRemoveImage(null);
        }}
        onConfirm={confirmRemove}
      />
      {!readOnly ? <ReplaceImageDialog
        caseId={caseId}
        image={replaceImage}
        open={Boolean(replaceImage)}
        onOpenChange={(open) => {
          if (!open) setReplaceImage(null);
        }}
      /> : null}
    </main>
  );
}
