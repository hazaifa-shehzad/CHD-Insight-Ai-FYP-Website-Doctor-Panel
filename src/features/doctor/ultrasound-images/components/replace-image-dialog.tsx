"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useContext, useState } from "react";
import { toast } from "sonner";
import { LuImagePlus, LuLoaderCircle, LuReplace, LuX } from "react-icons/lu";
import { WorkspaceVisible } from "@/auth/components/doctor-access-gate";
import { uncertainWrite } from "@/features/cases/utils/case-errors";
import {
  fileError,
  useCaseFileMutation,
} from "@/features/doctor/case-files/hooks/use-case-file-mutation";
import {
  acceptedExtensions,
  fileChecksum,
  formatFileSize,
  formatNames,
} from "@/features/doctor/case-files/utils/file-content";
import { ultrasoundImagesApi } from "@/features/ultrasound-images/api/ultrasound-images.api";
import { ImageValidationErrors } from "@/features/ultrasound-images/components/image-validation-errors";
import { UltrasoundImagePreview } from "@/features/ultrasound-images/components/ultrasound-image-preview";
import { UploadProgress } from "@/features/ultrasound-images/components/upload-progress";
import { useFindStoredImage } from "@/features/ultrasound-images/hooks/use-image-uploads";
import { ultrasoundImagesQueryKey } from "@/features/ultrasound-images/hooks/use-ultrasound-images";
import type {
  ReplaceUltrasoundImageVariables,
  UltrasoundImageRecord,
  UltrasoundImageValidationError,
  UploadRequirements,
} from "@/features/ultrasound-images/types/ultrasound-image.types";
import { validateUltrasoundImage } from "@/features/ultrasound-images/utils/validate-ultrasound-image";

interface ReplaceImageDialogProps {
  caseId: string;
  image: UltrasoundImageRecord;
  images: readonly UltrasoundImageRecord[];
  rules: UploadRequirements;
  onClose: () => void;
}

export function ReplaceImageDialog({
  caseId,
  image,
  images,
  rules,
  onClose,
}: ReplaceImageDialogProps) {
  const visible = useContext(WorkspaceVisible);
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<UltrasoundImageValidationError[]>([]);
  const [progress, setProgress] = useState(0);
  const [replacing, setReplacing] = useState(false);
  const findStored = useFindStoredImage(caseId);
  const replacement = useCaseFileMutation(
    caseId,
    ultrasoundImagesQueryKey(caseId),
    (input: ReplaceUltrasoundImageVariables) =>
      ultrasoundImagesApi.replace(caseId, input),
  );

  const reject = (
    message: string,
    code: UltrasoundImageValidationError["code"] = "rejected",
  ) => setErrors([{ code, message }]);

  const selectFile = async (selectedFile: File | undefined) => {
    setFile(null);
    setErrors([]);
    if (!selectedFile) return;
    const { error } = await validateUltrasoundImage(selectedFile, rules);
    if (error) return setErrors([error]);
    const checksum = await fileChecksum(selectedFile);
    if (checksum && images.some((item) => item.checksum === checksum))
      return reject("This image is already on this case.", "duplicate_file");
    setFile(selectedFile);
  };

  const replace = async () => {
    if (!file || replacing) return;
    setReplacing(true);
    setErrors([]);
    setProgress(0);
    const done = () => {
      toast.success("Image replaced. It needs your confirmation.");
      onClose();
    };
    try {
      await replacement.mutateAsync({
        imageId: image.id,
        file,
        onProgress: setProgress,
      });
      done();
    } catch (error) {
      if (!uncertainWrite(error)) {
        reject(fileError(error));
      } else {
        // The reply was lost. Read the list before offering another attempt.
        const found = await findStored(await fileChecksum(file));
        if (found === "stored") done();
        else if (found === "absent")
          reject(
            "The replacement did not finish. Your original image is kept.",
          );
        else {
          toast.error("The replacement could not be confirmed.", {
            description: "Load the images again before you try once more.",
          });
          onClose();
        }
      }
    } finally {
      setReplacing(false);
    }
  };

  return (
    <Dialog.Root
      open={visible}
      onOpenChange={(open) => {
        if (!open && visible && !replacing) onClose();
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
                The current image stays until the new one is saved. The new
                image then needs its own heart view and confirmation.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                disabled={replacing}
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
                accept={acceptedExtensions(rules.allowedMimeTypes).join()}
                className="sr-only"
                disabled={replacing}
                onChange={(event) => void selectFile(event.target.files?.[0])}
              />
              <LuImagePlus className="size-6 text-primary" aria-hidden="true" />
              <span className="mt-2 text-sm font-semibold text-foreground">
                Choose replacement image
              </span>
              <span className="mt-1 text-sm text-muted-foreground">
                {formatNames(rules.allowedMimeTypes)}, up to{" "}
                {formatFileSize(rules.maximumFileSizeBytes)}
              </span>
            </label>

            <ImageValidationErrors
              errors={errors}
              onDismiss={() => setErrors([])}
            />

            {file ? (
              <UltrasoundImagePreview
                blob={file}
                alt="Replacement ultrasound preview"
                className="aspect-[4/3] rounded-xl border border-border"
              />
            ) : null}

            {replacing ? (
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
                disabled={replacing}
                className="min-h-11 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted disabled:opacity-60"
              >
                Cancel
              </button>
            </Dialog.Close>
            <button
              type="button"
              onClick={() => void replace()}
              disabled={!file || replacing}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {replacing ? (
                <LuLoaderCircle
                  className="size-4 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              ) : (
                <LuReplace className="size-4" aria-hidden="true" />
              )}
              {replacing ? "Replacing…" : "Replace image"}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
