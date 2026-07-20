"use client";

import { useRef, useState, type DragEvent } from "react";
import { LuCloudUpload, LuImagePlus } from "react-icons/lu";
import { ULTRASOUND_ACCEPT_ATTRIBUTE } from "@/features/ultrasound-images/constants/upload.constants";

interface UltrasoundDropzoneProps {
  disabled?: boolean;
  remainingSlots: number;
  onFilesSelected: (files: File[]) => void;
}

export function UltrasoundDropzone({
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
      className={`rounded-xl border-2 border-dashed p-6 text-center transition sm:p-8 ${
        isDragging
          ? "border-primary bg-primary/10"
          : "border-border bg-card hover:border-primary/40 hover:bg-muted/20"
      } ${isDisabled ? "cursor-not-allowed opacity-60" : ""}`}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ULTRASOUND_ACCEPT_ATTRIBUTE}
        className="sr-only"
        disabled={isDisabled}
        onChange={(event) => selectFiles(event.target.files)}
        aria-label="Choose prenatal ultrasound images"
      />
      <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
        {isDragging ? (
          <LuCloudUpload className="size-6" aria-hidden="true" />
        ) : (
          <LuImagePlus className="size-6" aria-hidden="true" />
        )}
      </span>
      <h2 className="mt-4 text-base font-semibold text-foreground">
        {remainingSlots > 0
          ? "Add prenatal ultrasound images"
          : "Image limit reached"}
      </h2>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
        {remainingSlots > 0
          ? `Drag images here or browse from your device. ${remainingSlots} slot${remainingSlots === 1 ? "" : "s"} remaining.`
          : "Remove or replace an existing image before adding another."}
      </p>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={isDisabled}
        className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <LuImagePlus className="size-4" aria-hidden="true" />
        Browse images
      </button>
    </div>
  );
}
