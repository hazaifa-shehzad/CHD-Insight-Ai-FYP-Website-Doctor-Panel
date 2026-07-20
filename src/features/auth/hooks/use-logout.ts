"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { authApi } from "@/auth/api/auth.api";
import {
  AUTH_MESSAGES,
  AUTH_QUERY_KEYS,
  AUTH_ROUTES,
} from "@/auth/constants/auth.constants";

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation<void, Error, void>({
    mutationFn: () => authApi.logout(),
    onSuccess: () => {
      toast.success(AUTH_MESSAGES.logoutSuccess);
    },
    onSettled: () => {
      queryClient.removeQueries({ queryKey: AUTH_QUERY_KEYS.all });
      router.replace(AUTH_ROUTES.login);
      router.refresh();
    },
  });
}
