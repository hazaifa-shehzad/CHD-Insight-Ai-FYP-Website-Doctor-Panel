/**
 * Four decimals are enough to read. A score that would then look equal to the
 * threshold, or to 0 or 1, is shown in full.
 */
export function formatModelScore(score: number, threshold?: number): string {
  const short = score.toFixed(4);
  const misleading = [0, 1, threshold].some(
    (limit) =>
      limit !== undefined && score !== limit && short === limit.toFixed(4),
  );
  return misleading ? String(score) : short;
}

export function formatResultDate(value: string): string {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function formatDuration(durationMs: number): string {
  if (durationMs < 1_000) {
    return `${Math.max(0, Math.round(durationMs))} ms`;
  }

  const totalSeconds = Math.round(durationMs / 1_000);
  if (totalSeconds < 60) {
    return `${totalSeconds} sec`;
  }

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes} min ${seconds} sec`;
}
