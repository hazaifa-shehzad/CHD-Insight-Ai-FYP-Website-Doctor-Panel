const NONE_RECORDED = "none_recorded";

export function toggleHistorySelection(current: readonly string[], nextValue: string): string[] {
  if (nextValue === NONE_RECORDED) return current.includes(NONE_RECORDED) ? [] : [NONE_RECORDED];
  const withoutNone = current.filter((value) => value !== NONE_RECORDED);
  return withoutNone.includes(nextValue)
    ? withoutNone.filter((value) => value !== nextValue)
    : [...withoutNone, nextValue];
}

export function normalizeHistorySelection(values: readonly string[]): string[] {
  return values.includes(NONE_RECORDED) ? [NONE_RECORDED] : [...new Set(values)];
}
