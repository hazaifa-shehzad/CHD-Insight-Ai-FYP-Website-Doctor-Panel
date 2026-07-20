"use client";

import { FiActivity, FiLoader } from "react-icons/fi";

interface RunAnalysisButtonProps {
  onClick: () => void;
  disabled?: boolean;
  isLoading?: boolean;
  className?: string;
}

export function RunAnalysisButton({
  onClick,
  disabled = false,
  isLoading = false,
  className = "",
}: RunAnalysisButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm outline-none transition-[background-color,transform,box-shadow] hover:bg-primary/90 hover:shadow-md active:translate-y-px focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transform-none ${className}`}
    >
      {isLoading ? (
        <FiLoader className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
      ) : (
        <FiActivity className="size-4" aria-hidden="true" />
      )}
      {isLoading ? "Starting analysis…" : "Run AI analysis"}
    </button>
  );
}
