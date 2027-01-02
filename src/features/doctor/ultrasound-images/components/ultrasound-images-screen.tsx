"use client";

import { useIsMutating } from "@tanstack/react-query";
import { useState } from "react";
import { LuArrowRight, LuRefreshCw } from "react-icons/lu";
import { toast } from "sonner";
import { buttonStyles } from "@/components/ui/button-styles";
import { CaseActionBar } from "@/features/cases/components/case-action-bar";
import {
  caseFileMutationKey,
  fileError,
  useCaseFileMutation,
} from "@/features/doctor/case-files/hooks/use-case-file-mutation";
import { useUploadRequirements } from "@/features/doctor/case-files/hooks/use-upload-requirements";
import { ultrasoundImagesApi } from "@/features/ultrasound-images/api/ultrasound-images.api";
import { ImageUploadCard } from "@/features/ultrasound-images/components/image-upload-card";
import { ImageValidationErrors } from "@/features/ultrasound-images/components/image-validation-errors";
import { RemoveFileDialog } from "@/features/ultrasound-images/components/remove-file-dialog";
import { ReplaceImageDialog } from "@/features/ultrasound-images/components/replace-image-dialog";
import { UploadRulesNotice } from "@/features/doctor/case-files/components/upload-rules-notice";
import { UltrasoundDropzone } from "@/features/ultrasound-images/components/ultrasound-dropzone";
import { UltrasoundImageViewer } from "@/features/ultrasound-images/components/ultrasound-image-viewer";
import { UltrasoundImagesSkeleton } from "@/features/ultrasound-images/components/ultrasound-images-skeleton";
import { UploadedImagesGrid } from "@/features/ultrasound-images/components/uploaded-images-grid";
import { getViewLabel } from "@/features/ultrasound-images/constants/upload.constants";
import { useImageUploads } from "@/features/ultrasound-images/hooks/use-image-uploads";
import {
  ultrasoundImagesQueryKey,
  useUltrasoundImages,
} from "@/features/ultrasound-images/hooks/use-ultrasound-images";
import type {
  ImageConfirmation,
  UltrasoundImageRecord,
  UltrasoundImageValidationError,
} from "@/features/ultrasound-images/types/ultrasound-image.types";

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
  const requirements = useUploadRequirements();
  const uploads = useImageUploads(caseId);
  const listKey = ultrasoundImagesQueryKey(caseId);
  const removal = useCaseFileMutation(caseId, listKey, (imageId: string) =>
    ultrasoundImagesApi.remove(caseId, imageId),
  );
  const confirmation = useCaseFileMutation(
    caseId,
    listKey,
    ({ id, answers }: { id: string; answers: ImageConfirmation }) =>
      ultrasoundImagesApi.confirm(caseId, id, answers),
  );
  const changing =
    useIsMutating({ mutationKey: caseFileMutationKey(caseId) }) > 0;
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

  const rules = requirements.data;
  const uploadedImages = imagesQuery.data ?? [];
  const waiting = uploads.items.filter(
    (item) => item.status !== "error",
  ).length;
  const remainingSlots = rules
    ? Math.max(0, rules.maximumImages - uploadedImages.length - waiting)
    : 0;
  const nameOf = (image: UltrasoundImageRecord) =>
    `Image ${uploadedImages.findIndex(({ id }) => id === image.id) + 1}: ${getViewLabel(image.cardiacView)}`;

  const handleFilesSelected = (files: File[]) => {
    if (!rules) return;
    setSelectionErrors(
      files.slice(remainingSlots).map((file) => ({
        code: "image_limit_exceeded",
        fileName: file.name,
        message: `This case can hold up to ${rules.maximumImages} ultrasound images.`,
      })),
    );
    uploads.add(files.slice(0, remainingSlots), rules);
  };

  const confirmRemove = () => {
    if (!removeImage) return;
    removal.mutate(removeImage.id, {
      onSuccess: () => toast.success("Image removed from this case."),
      onError: (error) =>
        toast.error("Image not removed", { description: fileError(error) }),
      onSettled: () => setRemoveImage(null),
    });
  };

  const confirmImage = async (
    image: UltrasoundImageRecord,
    answers: ImageConfirmation,
  ) => {
    try {
      const saved = await confirmation.mutateAsync({ id: image.id, answers });
      toast.success(
        saved.clinicalValidationStatus === "CLINICIAN_CONFIRMED"
          ? "Image confirmed."
          : "Answers saved. This image is not confirmed.",
      );
      return true;
    } catch (error) {
      toast.error("Answers not saved", { description: fileError(error) });
      return false;
    }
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
          {rules ? (
            <UltrasoundDropzone
              rules={rules}
              remainingSlots={remainingSlots}
              disabled={!imagesQuery.isSuccess}
              onFilesSelected={handleFilesSelected}
            />
          ) : (
            <UploadRulesNotice
              loading={requirements.isFetching}
              onRetry={() => void requirements.refetch()}
            />
          )}
          <p className="mt-3 text-[0.9375rem] leading-6 text-muted-foreground">
            Use anonymized images only. Look at each picture yourself: the
            system can&apos;t find a name, ID or date written inside it.
          </p>
        </div>
      ) : null}

      <ImageValidationErrors
        errors={selectionErrors}
        onDismiss={() => setSelectionErrors([])}
      />

      {uploads.items.length > 0 ? (
        <section aria-labelledby="pending-uploads-title" className="space-y-4">
          <h2
            id="pending-uploads-title"
            className="text-lg font-semibold text-foreground"
          >
            {uploads.running ? "Uploading" : "Not uploaded"}
          </h2>
          <div className="grid items-start gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {uploads.items.map((item) => (
              <ImageUploadCard
                key={item.clientId}
                item={item}
                onDismiss={() => uploads.dismiss(item)}
                onRetry={() => rules && uploads.retry(item, rules)}
                onRecheck={() => void uploads.recheck(item)}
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
              {uploadedImages.length}
              {rules ? ` of ${rules.maximumImages}` : ""} added
            </p>
          </div>
          <UploadedImagesGrid
            images={uploadedImages}
            views={rules?.supportedCardiacViews ?? []}
            busy={changing}
            onView={setViewerImage}
            onReplace={setReplaceImage}
            onRemove={setRemoveImage}
            onConfirm={confirmImage}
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
            uploads.running || changing
              ? "Wait for the uploads to finish."
              : uploadedImages.length === 0
                ? "Add at least one ultrasound image to continue."
                : "Next, check the whole case before you run the analysis."
          }
        >
          <button
            type="button"
            onClick={onContinue}
            disabled={
              uploadedImages.length === 0 || uploads.running || changing
            }
            className={`${buttonStyles.primary} h-12`}
          >
            Continue to review
            <LuArrowRight className="size-4" aria-hidden="true" />
          </button>
        </CaseActionBar>
      ) : null}

      <UltrasoundImageViewer
        image={viewerImage}
        title={viewerImage ? nameOf(viewerImage) : "Ultrasound image"}
        onOpenChange={(open) => {
          if (!open) setViewerImage(null);
        }}
      />
      <RemoveFileDialog
        kind="image"
        title="Remove this ultrasound image?"
        description="New analyses will not use it. An analysis that already used it keeps its record."
        open={Boolean(removeImage)}
        isRemoving={removal.isPending}
        onOpenChange={(open) => {
          if (!open && !removal.isPending) setRemoveImage(null);
        }}
        onConfirm={confirmRemove}
      />
      {!readOnly && replaceImage && rules ? (
        <ReplaceImageDialog
          key={replaceImage.id}
          caseId={caseId}
          image={replaceImage}
          images={uploadedImages}
          rules={rules}
          onClose={() => setReplaceImage(null)}
        />
      ) : null}
    </div>
  );
}
