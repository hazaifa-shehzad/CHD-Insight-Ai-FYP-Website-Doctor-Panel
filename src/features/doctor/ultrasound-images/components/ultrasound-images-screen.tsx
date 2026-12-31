"use client";

import { useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { LuArrowRight, LuRefreshCw } from "react-icons/lu";
import { toast } from "sonner";
import { buttonStyles } from "@/components/ui/button-styles";
import { ANALYSIS_QUERY_KEYS } from "@/features/analyses/constants/analysis.constants";
import { CaseActionBar } from "@/features/cases/components/case-action-bar";
import { ImageUploadCard } from "@/features/ultrasound-images/components/image-upload-card";
import { ImageValidationErrors } from "@/features/ultrasound-images/components/image-validation-errors";
import { RemoveImageDialog } from "@/features/ultrasound-images/components/remove-image-dialog";
import { ReplaceImageDialog } from "@/features/ultrasound-images/components/replace-image-dialog";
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
  onContinue?: () => void;
  readOnly?: boolean;
  statusMessage?: string;
}

export function UltrasoundImagesScreen({
  caseId,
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
        (image) =>
          `${(image.originalFilename ?? image.displayName).toLowerCase()}:${image.sizeBytes}`,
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
    try {
      await ultrasoundImagesApi.confirm(caseId, image.id, input);
    } catch {
      toast.error("The image could not be confirmed. Please try again.");
      return;
    }
    await queryClient.invalidateQueries({ queryKey: ultrasoundImagesQueryKey(caseId) });
    await queryClient.invalidateQueries({ queryKey: ANALYSIS_QUERY_KEYS.readiness(caseId) });
  };

  return (
    <div className="min-w-0 space-y-6">
      {readOnly && statusMessage ? (
        <p className="rounded-lg bg-amber-50 px-4 py-3 text-[0.9375rem] leading-6 text-amber-900">
          {statusMessage}
        </p>
      ) : null}

      {!readOnly ? (
        <div>
          <UltrasoundDropzone
            remainingSlots={remainingSlots}
            disabled={imagesQuery.isLoading}
            onFilesSelected={handleFilesSelected}
          />
          <p className="mt-3 text-[0.9375rem] leading-6 text-muted-foreground">
            Use anonymized images only. No name, ID or date should be visible.
          </p>
        </div>
      ) : null}

      <ImageValidationErrors
        errors={selectionErrors}
        onDismiss={() => setSelectionErrors([])}
      />

      {pendingImages.length > 0 ? (
        <section aria-labelledby="pending-uploads-title" className="space-y-4">
          <h2
            id="pending-uploads-title"
            className="text-lg font-semibold text-foreground"
          >
            {isUploading ? "Uploading" : "Not uploaded"}
          </h2>
          <div className="grid items-start gap-5 sm:grid-cols-2 xl:grid-cols-3">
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

      {imagesQuery.isLoading ? <UltrasoundImagesSkeleton /> : null}

      {imagesQuery.isError ? (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center"
        >
          <h2 className="font-semibold text-foreground">
            Images could not be loaded
          </h2>
          <p className="mt-2 text-[0.9375rem] text-muted-foreground">
            Check the connection and confirm that this case is available to your
            account.
          </p>
          <button
            type="button"
            onClick={() => imagesQuery.refetch()}
            className={`${buttonStyles.secondary} mt-4`}
          >
            <LuRefreshCw className="size-4" aria-hidden="true" />
            Try again
          </button>
        </div>
      ) : null}

      {imagesQuery.isSuccess && uploadedImages.length > 0 ? (
        <section aria-labelledby="uploaded-images-title" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2
              id="uploaded-images-title"
              className="text-lg font-semibold text-foreground"
            >
              Images in this case
            </h2>
            <p className="text-[0.9375rem] text-muted-foreground">
              {uploadedImages.length} of {UPLOAD_REQUIREMENTS.maximumImages}{" "}
              added
            </p>
          </div>
          <UploadedImagesGrid
            images={uploadedImages}
            onView={setViewerImage}
            onReplace={setReplaceImage}
            onRemove={setRemoveImage}
            onConfirm={(image, input) => void confirmImage(image, input)}
            readOnly={readOnly}
          />
        </section>
      ) : null}

      {imagesQuery.isSuccess && uploadedImages.length === 0 && readOnly ? (
        <p className="text-[0.9375rem] text-muted-foreground">
          No ultrasound images were added to this case.
        </p>
      ) : null}

      {onContinue ? (
        <CaseActionBar
          hint={
            isUploading
              ? "Wait for the uploads to finish."
              : uploadedImages.length === 0
                ? "Add at least one ultrasound image to continue."
                : "Next, check the whole case before you run the analysis."
          }
        >
          <button
            type="button"
            onClick={onContinue}
            disabled={uploadedImages.length === 0 || isUploading}
            className={`${buttonStyles.primary} h-12`}
          >
            Continue to review
            <LuArrowRight className="size-4" aria-hidden="true" />
          </button>
        </CaseActionBar>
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
    </div>
  );
}
