import { apiClient } from "@/lib/api-client";
import { ApiError } from "@/lib/api-error";

/**
 * Read one private file through the signed-in client. The path is built from ids,
 * never from a link in a server reply. An error page or a cut-off reply is not a file.
 */
export async function downloadPrivateFile(
  path: string,
  expected: { mimeTypes: readonly string[]; sizeBytes: number },
  signal?: AbortSignal,
): Promise<Blob> {
  const response = await apiClient.get<unknown>(path, {
    responseType: "blob",
    signal,
  });
  const file = response.data;
  if (
    response.status !== 200 ||
    !(file instanceof Blob) ||
    !expected.mimeTypes.includes(file.type) ||
    file.size !== expected.sizeBytes
  )
    throw new ApiError("invalid", "The file could not be verified.");
  return file;
}
