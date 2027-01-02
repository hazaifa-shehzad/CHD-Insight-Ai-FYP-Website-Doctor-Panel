export function toggleHistorySelection(
  current: readonly string[],
  next: string,
): string[] {
  if (next === "none") return current.includes(next) ? [] : [next];
  const positive = current.filter((item) => item !== "none");
  return positive.includes(next)
    ? positive.filter((item) => item !== next)
    : [...positive, next];
}
