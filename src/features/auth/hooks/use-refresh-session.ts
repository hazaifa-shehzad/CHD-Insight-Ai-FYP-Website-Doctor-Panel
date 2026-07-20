"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { authApi } from "@/auth/api/auth.api";
import { AUTH_QUERY_KEYS } from "@/auth/constants/auth.constants";
import type { AuthSession } from "@/auth/types/auth.types";

export function useRefreshSession() {
  const queryClient = useQueryClient();

  return useMutation<AuthSession, Error, void>({
    mutationFn: () => authApi.refreshSession(),
    onSuccess: (session: AuthSession) => {
      queryClient.setQueryData(AUTH_QUERY_KEYS.currentUser, {
        user: session.user,
      });
    },
  });
}
