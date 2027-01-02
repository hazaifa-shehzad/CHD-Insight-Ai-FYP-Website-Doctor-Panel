"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { doctorSession } from "@/auth/doctor-session";
import { CASE_QUERY_KEYS } from "@/features/cases/constants/case.constants";
import { uncertainWrite } from "@/features/cases/utils/case-errors";
import {
  getFeedback,
  submitFeedback,
} from "@/features/doctor/feedback/api/feedback.api";
import { feedbackQueryKeys } from "@/features/doctor/feedback/hooks/use-feedback";
import type {
  FeedbackContext,
  SubmitFeedbackInput,
} from "@/features/doctor/feedback/types/feedback.types";
import { sameFeedback } from "@/features/doctor/feedback/utils/feedback.utils";
import { ApiError } from "@/lib/api-error";

/** The save may have arrived. It must be looked up before it is sent again. */
export class UnconfirmedFeedback extends Error {}

/** The saved feedback was read again and this save is not in it. */
export class FeedbackNotSaved extends Error {}

/** Another analysis or a newer version was saved since the doctor opened the page. */
export class FeedbackOutdated extends Error {}

export const useSubmitFeedback = (caseId: string) => {
  const client = useQueryClient();
  const account = doctorSession(client).accountSignal;
  const key = feedbackQueryKeys.detail(caseId);

  async function findSaved(sent: SubmitFeedbackInput, refusal?: unknown) {
    let latest: FeedbackContext;
    try {
      latest = await getFeedback(caseId, account);
    } catch {
      account.throwIfAborted();
      throw new UnconfirmedFeedback();
    }
    account.throwIfAborted();
    client.setQueryData(key, latest);
    const saved = latest.existingFeedback;
    if (saved && sameFeedback(saved, sent)) return saved;
    if (
      latest.analysisId !== sent.analysisId ||
      (saved?.updatedAt ?? null) !== sent.expectedUpdatedAt
    )
      throw new FeedbackOutdated();
    throw refusal ?? new FeedbackNotSaved();
  }

  return useMutation({
    retry: false,
    gcTime: 0,
    networkMode: "always",
    mutationFn: async ({
      input,
      checkOnly,
    }: {
      input: SubmitFeedbackInput;
      checkOnly: boolean;
    }) => {
      account.throwIfAborted();
      if (checkOnly) return findSaved(input);
      try {
        const saved = await submitFeedback(input, account);
        account.throwIfAborted();
        client.setQueryData<FeedbackContext>(
          key,
          (current) => current && { ...current, existingFeedback: saved },
        );
        return saved;
      } catch (error) {
        account.throwIfAborted();
        if (uncertainWrite(error)) return findSaved(input);
        if (error instanceof ApiError && error.status === 409) {
          // The case may have been archived in the meantime.
          void client.invalidateQueries({
            queryKey: CASE_QUERY_KEYS.detail(caseId),
          });
          return findSaved(input, error);
        }
        throw error;
      }
    },
    onSuccess: () => {
      if (!account.aborted) void client.invalidateQueries({ queryKey: key });
    },
  });
};
