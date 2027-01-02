interface UploadProgressProps {
  progress: number;
  label?: string;
}

// All bytes sent is not the same as saved. The server still checks and stores the file.
const SENT = "Sent. The server is checking and saving it…";

export function UploadProgress({
  progress,
  label = "Upload progress",
}: UploadProgressProps) {
  const normalizedProgress = Math.min(100, Math.max(0, Math.round(progress)));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="font-medium text-muted-foreground" aria-live="polite">
          {normalizedProgress === 100 ? SENT : label}
        </span>
        <span className="font-semibold tabular-nums text-foreground">
          {normalizedProgress}%
        </span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={normalizedProgress}
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${normalizedProgress}%` }}
        />
      </div>
    </div>
  );
}
