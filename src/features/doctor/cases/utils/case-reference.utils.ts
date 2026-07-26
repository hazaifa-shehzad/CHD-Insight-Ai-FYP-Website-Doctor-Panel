export const CASE_REFERENCE_PATTERN = /^CHD-\d{4}-\d{4}$/;

export function createFallbackCaseReference(value: string): string {
  const digits = value.match(/\d/g)?.join("").slice(-4);
  if (digits) {
    return `CHD-${new Date().getFullYear()}-${digits.padStart(4, "0")}`;
  }

  const hash = [...value].reduce(
    (total, character) => (total * 31 + character.charCodeAt(0)) % 10_000,
    0,
  );
  return `CHD-${new Date().getFullYear()}-${String(hash).padStart(4, "0")}`;
}
