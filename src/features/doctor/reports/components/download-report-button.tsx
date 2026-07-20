"use client";

import { HiArrowDownTray } from "react-icons/hi2";
import { toast } from "sonner";

import { useDownloadReport } from "../hooks/use-download-report";

interface DownloadReportButtonProps {
  reportId: string;
  compact?: boolean;
}

export function DownloadReportButton({
  reportId,
  compact = false,
}: DownloadReportButtonProps) {
  const download = useDownloadReport();

  const handleDownload = async () => {
    try {
      await download.mutateAsync(reportId);
      toast.success("Report download started");
    } catch {
      toast.error("The report could not be downloaded");
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleDownload()}
      disabled={download.isPending}
      className={
        compact
          ? "inline-flex size-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
          : "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
      }
      aria-label={compact ? "Download report" : undefined}
    >
      <HiArrowDownTray aria-hidden="true" className="size-4" />
      {compact ? null : download.isPending ? "Preparing…" : "Download report"}
    </button>
  );
}
