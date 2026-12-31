"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { authApi } from "@/auth/api/auth.api";
import {
  AUTH_MESSAGES,
  AUTH_ROUTES,
} from "@/auth/constants/auth.constants";

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation<void, Error, void>({
    mutationFn: () => authApi.logout(),
    onSuccess: () => {
      toast.success(AUTH_MESSAGES.logoutSuccess);
      // Case data held in memory must not outlive the session.
      queryClient.clear();
      router.replace(AUTH_ROUTES.login);
      router.refresh();
    },
    onError: () => {
      toast.error(AUTH_MESSAGES.logoutFailed);
    },
  });
}
