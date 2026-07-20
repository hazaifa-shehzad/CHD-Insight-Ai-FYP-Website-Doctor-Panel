import axios from "axios";

import { CONTACT_API_PATH } from "@/features/contact/constants/contact.constants";
import type {
  ContactSubmissionPayload,
  ContactSubmissionResponse,
} from "@/features/contact/types/contact.types";

const contactApiEnabled = process.env.NEXT_PUBLIC_CONTACT_API_ENABLED === "true";

function createLocalResponse(): ContactSubmissionResponse {
  return {
    referenceId: globalThis.crypto.randomUUID(),
    submittedAt: new Date().toISOString(),
    delivery: "local",
    message:
      "The form passed validation and completed the local demonstration workflow. No message was delivered to a server.",
  };
}

export async function submitContact(
  payload: ContactSubmissionPayload,
): Promise<ContactSubmissionResponse> {
  if (!contactApiEnabled) {
    await new Promise<void>((resolve) => {
      globalThis.setTimeout(resolve, 650);
    });

    return createLocalResponse();
  }

  try {
    const response = await axios.post<ContactSubmissionResponse>(CONTACT_API_PATH, payload, {
      headers: {
        "Content-Type": "application/json",
      },
      timeout: 12_000,
    });

    return response.data;
  } catch {
    throw new Error("The contact service is currently unavailable. Please try again later.");
  }
}
