/** Only the configured FastAPI v1 root is a credentialed destination. */
export function resolveApiBaseUrl(): URL | null {
  const value = process.env.NEXT_PUBLIC_API_BASE_URL?.trim().replace(
    /\/+$/,
    "",
  );
  if (
    !value ||
    !/^https?:\/\/(?:[a-zA-Z0-9.-]+|\[::1\])(?::\d+)?\/api\/v1$/.test(value)
  )
    return null;

  try {
    const url = new URL(value);
    const loopback = ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
    if (url.port === "0" || (url.protocol === "http:" && !loopback))
      return null;
    return url;
  } catch {
    return null;
  }
}
