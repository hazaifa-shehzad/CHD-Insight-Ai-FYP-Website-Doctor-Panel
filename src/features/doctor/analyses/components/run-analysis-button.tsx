"use client";

import { FiActivity, FiLoader } from "react-icons/fi";
import { buttonStyles } from "@/components/ui/button-styles";

interface RunAnalysisButtonProps {
  onClick: () => void;
  disabled?: boolean;
  isLoading?: boolean;
}

export function RunAnalysisButton({
  onClick,
  disabled = false,
  isLoading = false,
}: RunAnalysisButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`${buttonStyles.primary} h-12`}
    >
      {isLoading ? (
        <FiLoader
          className="size-4 animate-spin motion-reduce:animate-none"
          aria-hidden="true"
        />
      ) : (
        <FiActivity className="size-4" aria-hidden="true" />
      )}
      {isLoading ? "Starting analysis…" : "Run AI analysis"}
    </button>
  );
}
