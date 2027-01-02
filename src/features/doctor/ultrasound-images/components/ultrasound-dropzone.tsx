"use client";

import { useRef, useState, type DragEvent } from "react";
import { LuCloudUpload, LuImagePlus } from "react-icons/lu";
import { buttonStyles } from "@/components/ui/button-styles";
import {
  acceptedExtensions,
  formatFileSize,
  formatNames,
} from "@/features/doctor/case-files/utils/file-content";
import type { UploadRequirements } from "@/features/ultrasound-images/types/ultrasound-image.types";

interface UltrasoundDropzoneProps {
  rules: UploadRequirements;
  disabled?: boolean;
  remainingSlots: number;
  onFilesSelected: (files: File[]) => void;
}

export function UltrasoundDropzone({
  rules,
  disabled = false,
  remainingSlots,
  onFilesSelected,
}: UltrasoundDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const isDisabled = disabled || remainingSlots <= 0;

  const selectFiles = (fileList: FileList | null) => {
    if (!fileList || isDisabled) {
      return;
    }

    onFilesSelected(Array.from(fileList));
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    selectFiles(event.dataTransfer.files);
  };

  return (
    <div
      onDragEnter={(event) => {
        event.preventDefault();
        if (!isDisabled) setIsDragging(true);
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsDragging(false);
        }
      }}
      onDrop={handleDrop}
      className={`flex flex-col items-center gap-x-5 gap-y-4 rounded-xl border-2 border-dashed p-6 text-center transition-colors md:flex-row md:text-left ${
        isDragging
          ? "border-primary bg-primary/10"
          : "border-input bg-muted/30 hover:border-primary"
      } ${isDisabled ? "cursor-not-allowed opacity-60" : ""}`}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={acceptedExtensions(rules.allowedMimeTypes).join()}
        className="sr-only"
        disabled={isDisabled}
        onChange={(event) => selectFiles(event.target.files)}
        aria-label="Choose prenatal ultrasound images"
      />
      <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary-strong">
        {isDragging ? (
          <LuCloudUpload className="size-6" aria-hidden="true" />
        ) : (
          <LuImagePlus className="size-6" aria-hidden="true" />
        )}
      </span>
      <div className="md:flex-1">
        <h2 className="text-lg font-semibold text-foreground">
          {remainingSlots > 0
            ? "Drag ultrasound images here"
            : "This case has the most images allowed"}
        </h2>
        <p className="mt-1 text-[0.9375rem] leading-6 text-muted-foreground">
          {remainingSlots > 0
            ? `You can add ${remainingSlots} more. ${formatNames(rules.allowedMimeTypes)}, up to ${formatFileSize(rules.maximumFileSizeBytes)} each, at least ${rules.minimumWidth} × ${rules.minimumHeight} px.`
            : "Remove or replace an image to add another."}
        </p>
      </div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={isDisabled}
        className={buttonStyles.primary}
      >
        Choose images
      </button>
    </div>
  );
}
