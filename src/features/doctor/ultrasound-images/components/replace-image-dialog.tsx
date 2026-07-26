"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { LuImagePlus, LuLoaderCircle, LuReplace, LuX } from "react-icons/lu";
import { ultrasoundImagesApi } from "@/features/ultrasound-images/api/ultrasound-images.api";
import { ImageValidationErrors } from "@/features/ultrasound-images/components/image-validation-errors";
import { UltrasoundImagePreview } from "@/features/ultrasound-images/components/ultrasound-image-preview";
import { UploadProgress } from "@/features/ultrasound-images/components/upload-progress";
import { ULTRASOUND_ACCEPT_ATTRIBUTE } from "@/features/ultrasound-images/constants/upload.constants";
import { useImagePreview } from "@/features/ultrasound-images/hooks/use-image-preview";
import { ultrasoundImagesQueryKey } from "@/features/ultrasound-images/hooks/use-ultrasound-images";
import { ANALYSIS_QUERY_KEYS } from "@/features/analyses/constants/analysis.constants";
import type {
  UltrasoundImageRecord,
  UltrasoundImageValidationError,
} from "@/features/ultrasound-images/types/ultrasound-image.types";
import { validateUltrasoundImage } from "@/features/ultrasound-images/utils/validate-ultrasound-image";

interface ReplaceImageDialogProps {
  caseId: string;
  image: UltrasoundImageRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ReplaceImageDialog({
  caseId,
  image,
  open,
  onOpenChange,
}: ReplaceImageDialogProps) {
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<UltrasoundImageValidationError[]>([]);
  const [progress, setProgress] = useState(0);
  const previewState = useImagePreview(file);

  const replaceMutation = useMutation({
    mutationFn: async () => {
      if (!file || !image) {
        throw new Error("A replacement image is required.");
      }

      return ultrasoundImagesApi.replace(caseId, {
        imageId: image.id,
        file,
        viewType: image.viewType,
        onProgress: setProgress,
      });
    },
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ultrasoundImagesQueryKey(caseId),
      });
      await queryClient.invalidateQueries({
        queryKey: ANALYSIS_QUERY_KEYS.readiness(caseId),
      });
      toast.success(response.message);
      setFile(null);
      setErrors([]);
      setProgress(0);
      onOpenChange(false);
    },
    onError: () => toast.error("The image could not be replaced."),
  });

  const selectFile = async (selectedFile: File | null) => {
    setFile(null);
    setErrors([]);
    setProgress(0);

    if (!selectedFile) return;
    const validation = await validateUltrasoundImage(selectedFile);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    setFile(selectedFile);
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && replaceMutation.isPending) {
          return;
        }

        if (!nextOpen) {
          setFile(null);
          setErrors([]);
          setProgress(0);
        }
        onOpenChange(nextOpen);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
        <Dialog.Content className="fixed bottom-0 left-0 right-0 z-50 max-h-[92vh] overflow-y-auto rounded-t-2xl border border-border bg-background p-5 shadow-2xl sm:bottom-auto sm:left-1/2 sm:right-auto sm:top-1/2 sm:w-[min(92vw,38rem)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-xl sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-lg font-semibold text-foreground">
                Replace ultrasound image
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm leading-6 text-muted-foreground">
                The replacement will keep the same case association and clinical
                view classification.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                disabled={replaceMutation.isPending}
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"
                aria-label="Close replace image dialog"
              >
                <LuX className="size-4" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          <div className="mt-5 space-y-4">
            <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-card p-5 text-center transition hover:border-primary/40 hover:bg-muted/20 focus-within:ring-2 focus-within:ring-primary/30">
              <input
                type="file"
                accept={ULTRASOUND_ACCEPT_ATTRIBUTE}
                className="sr-only"
                disabled={replaceMutation.isPending}
                onChange={(event) =>
                  void selectFile(event.target.files?.[0] ?? null)
                }
              />
              <LuImagePlus className="size-6 text-primary" aria-hidden="true" />
              <span className="mt-2 text-sm font-semibold text-foreground">
                Choose replacement image
              </span>
              <span className="mt-1 text-xs text-muted-foreground">
                Any browser-readable image
              </span>
            </label>

            <ImageValidationErrors
              errors={errors}
              onDismiss={() => setErrors([])}
            />

            {previewState.isLoading ? (
              <div className="flex h-56 items-center justify-center rounded-xl bg-muted">
                <LuLoaderCircle
                  className="size-5 animate-spin text-primary motion-reduce:animate-none"
                  aria-label="Loading preview"
                />
              </div>
            ) : null}

            {previewState.preview ? (
              <UltrasoundImagePreview
                src={previewState.preview.url}
                alt="Replacement ultrasound preview"
                className="aspect-[4/3] rounded-xl border border-border"
              />
            ) : null}

            {replaceMutation.isPending ? (
              <UploadProgress
                progress={progress}
                label="Replacement progress"
              />
            ) : null}
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Dialog.Close asChild>
              <button
                type="button"
                disabled={replaceMutation.isPending}
                className="min-h-11 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted disabled:opacity-60"
              >
                Cancel
              </button>
            </Dialog.Close>
            <button
              type="button"
              onClick={() => replaceMutation.mutate()}
              disabled={!file || replaceMutation.isPending}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {replaceMutation.isPending ? (
                <LuLoaderCircle
                  className="size-4 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              ) : (
                <LuReplace className="size-4" aria-hidden="true" />
              )}
              {replaceMutation.isPending ? "Replacing…" : "Replace image"}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
