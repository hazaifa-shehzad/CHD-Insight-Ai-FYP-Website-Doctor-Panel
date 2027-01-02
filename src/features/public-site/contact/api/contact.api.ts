import axios from "axios";
import { z } from "zod";

import { CONTACT_API_PATH } from "@/features/contact/constants/contact.constants";
import type {
  ContactSubmissionPayload,
  ContactSubmissionResponse,
} from "@/features/contact/types/contact.types";
import { checkResponse } from "@/lib/api-response";

/** Off until a contact service exists. While off, nothing is sent and nothing is confirmed. */
export const contactApiEnabled = process.env.NEXT_PUBLIC_CONTACT_API_ENABLED === "true";

const confirmationSchema = z.object({
  referenceId: z.string().min(1),
  submittedAt: z.string().min(1),
  message: z.string().min(1),
});

export async function submitContact(
  payload: ContactSubmissionPayload,
): Promise<ContactSubmissionResponse> {
  if (!contactApiEnabled) {
    throw new Error("The contact service is not connected yet. Your message was not sent.");
  }

  try {
    const response = await axios.post<unknown>(CONTACT_API_PATH, payload, {
      headers: {
        "Content-Type": "application/json",
      },
      timeout: 12_000,
    });

    return checkResponse<ContactSubmissionResponse>(
      response.data,
      confirmationSchema,
      "The message was not confirmed.",
    );
  } catch {
    throw new Error("The contact service is currently unavailable. Please try again later.");
  }
}
