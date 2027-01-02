import { LuRefreshCw } from "react-icons/lu";
import { buttonStyles } from "@/components/ui/button-styles";

/** Takes the place of a file picker until the server's limits are known. */
export function UploadRulesNotice({
  loading,
  onRetry,
}: {
  loading: boolean;
  onRetry: () => void;
}) {
  if (loading)
    return (
      <div
        role="status"
        className="h-32 animate-pulse rounded-xl bg-muted motion-reduce:animate-none"
      >
        <span className="sr-only">Loading upload rules</span>
      </div>
    );
  return (
    <div
      role="alert"
      className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center"
    >
      <h2 className="font-semibold text-foreground">
        Uploads are not available right now
      </h2>
      <p className="mt-2 text-[0.9375rem] leading-6 text-muted-foreground">
        The allowed file types and sizes could not be loaded, so new files are
        paused. Saved files are not affected.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className={`${buttonStyles.secondary} mt-4`}
      >
        <LuRefreshCw className="size-4" aria-hidden="true" />
        Try again
      </button>
    </div>
  );
}
