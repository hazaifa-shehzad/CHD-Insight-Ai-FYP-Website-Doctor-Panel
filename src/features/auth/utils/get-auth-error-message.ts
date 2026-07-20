import axios from "axios";

import { AUTH_MESSAGES } from "@/auth/constants/auth.constants";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function extractMessage(payload: unknown): string | undefined {
  if (!isRecord(payload)) {
    return undefined;
  }

  const directMessage = payload.message;
  if (typeof directMessage === "string" && directMessage.trim().length > 0) {
    return directMessage.trim();
  }

  const errors = payload.errors;
  if (Array.isArray(errors)) {
    const firstMessage = errors.find(
      (entry): entry is string =>
        typeof entry === "string" && entry.trim().length > 0,
    );

    return firstMessage?.trim();
  }

  if (isRecord(errors)) {
    for (const value of Object.values(errors)) {
      if (typeof value === "string" && value.trim().length > 0) {
        return value.trim();
      }

      if (Array.isArray(value)) {
        const firstMessage = value.find(
          (entry): entry is string =>
            typeof entry === "string" && entry.trim().length > 0,
        );

        if (firstMessage) {
          return firstMessage.trim();
        }
      }
    }
  }

  return undefined;
}

export function getAuthErrorMessage(
  error: unknown,
  fallback = AUTH_MESSAGES.genericError,
): string {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error && error.message.trim().length > 0
      ? error.message
      : fallback;
  }

  const serverMessage = extractMessage(error.response?.data);
  if (serverMessage) {
    return serverMessage;
  }

  if (error.code === "ECONNABORTED") {
    return "The request timed out. Check your connection and try again.";
  }

  if (!error.response) {
    return "Unable to reach the server. Check your connection and try again.";
  }

  switch (error.response.status) {
    case 400:
      return "The submitted information is invalid. Review the form and try again.";
    case 401:
      return "The email address or password is incorrect.";
    case 403:
      return "Your account does not have permission to perform this action.";
    case 404:
      return "The requested authentication service could not be found.";
    case 409:
      return "This request conflicts with the current account state.";
    case 422:
      return "Some information needs attention before you can continue.";
    case 429:
      return "Too many attempts were made. Please wait before trying again.";
    default:
      return error.response.status >= 500
        ? "The authentication service is temporarily unavailable. Please try again."
        : fallback;
  }
}
