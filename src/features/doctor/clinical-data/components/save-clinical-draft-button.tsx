"use client";

import { LuLoaderCircle, LuSave } from "react-icons/lu";

interface SaveClinicalDraftButtonProps {
  disabled?: boolean;
  isSaving: boolean;
  onSave: () => void;
}

export function SaveClinicalDraftButton({
  disabled = false,
  isSaving,
  onSave,
}: SaveClinicalDraftButtonProps) {
  return (
    <button
      type="button"
      onClick={onSave}
      disabled={disabled || isSaving}
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-input bg-card px-4 text-[0.9375rem] font-semibold text-foreground shadow-sm transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isSaving ? (
        <LuLoaderCircle
          className="size-4 animate-spin motion-reduce:animate-none"
          aria-hidden="true"
        />
      ) : (
        <LuSave className="size-4" aria-hidden="true" />
      )}
      {isSaving ? "Saving draft…" : "Save draft"}
    </button>
  );
}
