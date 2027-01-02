const SIGNATURES = [
  {
    mimeType: "application/pdf",
    bytes: [0x25, 0x50, 0x44, 0x46, 0x2d],
    extensions: ["pdf"],
  },
  {
    mimeType: "image/png",
    bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
    extensions: ["png"],
  },
  {
    mimeType: "image/jpeg",
    bytes: [0xff, 0xd8, 0xff],
    extensions: ["jpg", "jpeg"],
  },
];

export const formatFileSize = (bytes: number): string =>
  bytes < 1024
    ? `${bytes} B`
    : bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(1).replace(".0", "")} MB`;

export const acceptedExtensions = (mimeTypes: readonly string[]) =>
  SIGNATURES.filter((s) => mimeTypes.includes(s.mimeType)).flatMap((s) =>
    s.extensions.map((extension) => "." + extension),
  );

/** "JPG or PNG", for the hints next to a file picker. */
export const formatNames = (mimeTypes: readonly string[]) =>
  SIGNATURES.filter((s) => mimeTypes.includes(s.mimeType))
    .map((s) => s.extensions[0].toUpperCase())
    .join(", ")
    .replace(/, ([^,]+)$/, " or $1");

/**
 * An early check that saves the doctor a wasted upload. It never changes the
 * file. The server repeats these checks and makes the decision.
 */
export async function checkFileContent(
  file: File,
  allowedMimeTypes: readonly string[],
  maximumBytes: number,
): Promise<string | undefined> {
  if (!file.size) return "The file is empty.";
  if (file.size > maximumBytes)
    return `The file is larger than ${formatFileSize(maximumBytes)}.`;
  const start = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const type = SIGNATURES.find(({ bytes }) =>
    bytes.every((byte, index) => start[index] === byte),
  );
  if (!type || !allowedMimeTypes.includes(type.mimeType))
    return `Use a ${formatNames(allowedMimeTypes)} file.`;
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!type.extensions.includes(extension))
    return "The file name ending does not match what is in the file.";
}

/**
 * Compared with the server's list to recognise a file that is already stored.
 * Undefined where the browser does not offer hashing. The server still checks.
 */
export async function fileChecksum(file: Blob): Promise<string | undefined> {
  if (!globalThis.crypto?.subtle) return;
  const digest = await crypto.subtle.digest(
    "SHA-256",
    await file.arrayBuffer(),
  );
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}
