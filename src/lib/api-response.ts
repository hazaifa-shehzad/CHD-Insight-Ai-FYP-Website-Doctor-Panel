import type { ZodType } from "zod";

/**
 * Returns the payload only when it holds the fields the screen depends on.
 * An empty, broken or unrelated reply becomes an error, never a saved record.
 */
export function checkResponse<T>(
  payload: unknown,
  schema: ZodType,
  message: string,
): T {
  if (!schema.safeParse(payload).success) throw new Error(message);
  return payload as T;
}
