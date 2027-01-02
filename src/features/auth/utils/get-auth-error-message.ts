import { AUTH_MESSAGES } from "@/auth/constants/auth.constants";
import { ApiError } from "@/lib/api-error";

export function getAuthErrorMessage(
  error: unknown,
  operation: "login" | "recovery" | "reset" | "change" = "login",
): string {
  if (!(error instanceof ApiError)) return AUTH_MESSAGES.genericError;
  if(operation==="recovery" && error.status===503) return "Email recovery is unavailable. Contact your authorized support team.";
  if(operation==="reset" && error.status===422) return AUTH_MESSAGES.invalidResetLink;
  if(operation==="change" && error.status===401) return "Check your current password or sign in again.";

  switch (error.status) {
    case 400:
      return "The submitted information is invalid. Review the form and try again.";
    case 401:
      // The server gives one answer for all of these, so an account is never revealed.
      return "The email address or password is incorrect, or the account is not active.";
    case 403:
      // Sign-in and recovery return this only for a page address the server does not trust.
      if(operation!=="change") return "This page address is not allowed to sign in. Open the portal from its official address.";
      return "Your account does not have permission to perform this action.";
    case 404:
      return "The requested authentication service could not be found.";
    case 409:
      return "This request conflicts with the current account state.";
    case 429:
      return error.retryAfterSeconds
        ? `Too many attempts. Try again in ${error.retryAfterSeconds} seconds.`
        : "Too many attempts were made. Please wait before trying again.";
    default:
      return error.status && error.status >= 500
        ? "The authentication service is temporarily unavailable. Please try again."
        : error.message;
  }
}
