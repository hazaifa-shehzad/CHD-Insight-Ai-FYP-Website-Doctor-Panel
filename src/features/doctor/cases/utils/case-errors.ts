import axios from "axios";
import { ApiError } from "@/lib/api-error";

export function uncertainWrite(error: unknown) {
  return (
    axios.isCancel(error) ||
    !(error instanceof ApiError) ||
    error.kind === "network" ||
    error.kind === "timeout" ||
    (error.kind === "invalid" && !error.status) ||
    (error.status ?? 0) >= 500
  );
}

export function caseError(error: unknown, writing = false) {
  if (writing && uncertainWrite(error)) {
    return "The change could not be confirmed. Check the case list and latest details before submitting again.";
  }
  if (error instanceof ApiError) {
    if (error.status === 403 || error.status === 404)
      return "This case or action is unavailable. Check your access.";
    if (error.status === 409)
      return "The case may have changed. Reopen it before submitting again.";
    if (error.status === 401)
      return "Check your sign-in and review the case before continuing.";
    return error.message;
  }
  return "The request could not be completed.";
}
