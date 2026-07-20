"use client";

import { useMutation } from "@tanstack/react-query";

import { submitContact } from "@/features/contact/api/contact.api";
import type {
  ContactSubmissionPayload,
  ContactSubmissionResponse,
} from "@/features/contact/types/contact.types";

export function useSubmitContact() {
  return useMutation<ContactSubmissionResponse, Error, ContactSubmissionPayload>({
    mutationKey: ["contact", "submit"],
    mutationFn: submitContact,
  });
}
