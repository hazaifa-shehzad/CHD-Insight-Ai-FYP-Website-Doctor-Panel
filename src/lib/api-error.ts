import axios from "axios";

const messages: Record<number, string> = {
  400: "Review the submitted information and try again.",
  401: "Please sign in to continue.",
  403: "This action is not permitted. Check your session and permissions.",
  404: "The requested resource is unavailable.",
  409: "The record may have changed. Refresh it before trying again.",
  413: "The upload exceeds the size limit.",
  415: "This file or request format is not supported.",
  422: "Some information needs attention before you can continue.",
  429: "Too many requests. Please wait before trying again.",
  500: "The server could not complete the request.",
  503: "The service is temporarily unavailable. Check the latest status before retrying.",
};

// Only fixed public messages from app/core/exceptions.py may reach the UI.
const publicDetails = new Set([
  "This ultrasound file is already active on this case.",
  "The case image limit has been reached. Replace or retire an image first.",
  "Invalid, empty or unsupported file. Check the file content and extension.",
  "File exceeds the upload size limit.",
  "Use a valid single-frame JPEG or PNG within the image dimension and pixel limits.",
  "Image contains embedded metadata. Provide a de-identified export.",
]);

export class ApiError extends Error {
  constructor(
    readonly kind: "configuration" | "csrf" | "network" | "timeout" | "http" | "invalid",
    message: string,
    readonly status?: number,
    readonly requestId?: string,
    readonly retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function httpMessage(status: number, data: unknown): string {
  const detail =
    data && typeof data === "object" && "detail" in data
      ? data.detail
      : undefined;
  if (typeof detail === "string" && publicDetails.has(detail)) return detail;
  if (status === 422 && Array.isArray(detail)) {
    // Do not echo field paths, submitted values, validator text or context.
    const count = detail.filter(
      (item) => Array.isArray(item?.loc) && typeof item.msg === "string",
    ).length;
    if (count > 0)
      return count === 1
        ? "Check the form. One entry is invalid."
        : "Check the form. " + count + " entries are invalid.";
  }
  return messages[status] ?? "The request could not be completed.";
}

/** Discard the original request, headers, payload and exception before caching. */
export function transportError(error: unknown): Error {
  if (error instanceof ApiError) return error;
  if (axios.isCancel(error))
    return new axios.CanceledError("Request canceled.");
  if (axios.isAxiosError<unknown>(error)) {
    if (error.response) {
      const { status, data, headers } = error.response;
      const id = headers["x-request-id"];
      const retry = headers["retry-after"];
      return new ApiError(
        "http",
        httpMessage(status, data),
        status,
        typeof id === "string" &&
          /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id)
          ? id
          : undefined,
        typeof retry === "string" && /^\d{1,9}$/.test(retry)
          ? Number(retry)
          : undefined,
      );
    }
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return new ApiError(
        "timeout",
        "The request timed out. Check the latest status before retrying.",
      );
    }
  }
  return new ApiError(
    "network",
    "Unable to reach the server. Check your connection.",
  );
}
