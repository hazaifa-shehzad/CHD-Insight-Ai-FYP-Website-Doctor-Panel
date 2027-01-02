"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { doctorSession } from "@/auth/doctor-session";
import { notificationQueryKeys } from "@/features/notifications/hooks/use-notifications";
import type {
  Notification,
  NotificationsResponse,
} from "@/features/notifications/types/notification.types";

/**
 * Shared by "mark read" and "mark all read". The rows change at once, and the
 * counts are then read from the server, which may hold newer notifications.
 */
export function useReadMutation<Result, Input = void>({
  send,
  apply,
  success,
  failure,
}: {
  send: (input: Input) => Promise<Result>;
  apply: (result: Result, item: Notification) => Notification;
  success?: string;
  failure: string;
}) {
  const client = useQueryClient();
  const account = doctorSession(client).accountSignal;
  return useMutation({
    networkMode: "always",
    mutationFn: send,
    onSuccess: (result) => {
      if (account.aborted) return;
      client.setQueriesData<NotificationsResponse>(
        { queryKey: notificationQueryKeys.lists() },
        (current) =>
          current && {
            ...current,
            items: current.items.map((item) => apply(result, item)),
          },
      );
      if (success) toast.success(success);
    },
    onError: () => {
      if (!account.aborted) toast.error(failure);
    },
    // Also after a failure: the change may have been saved without a reply.
    onSettled: () => {
      if (!account.aborted)
        void client.invalidateQueries({ queryKey: notificationQueryKeys.all });
    },
  });
}
