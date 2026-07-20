"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { authApi } from "@/auth/api/auth.api";
import {
  AUTH_MESSAGES,
  AUTH_QUERY_KEYS,
  AUTH_ROUTES,
} from "@/auth/constants/auth.constants";
import type { AuthSession, LoginRequest } from "@/auth/types/auth.types";

interface UseLoginOptions {
  redirectTo?: string;
}

function getSafeRedirectPath(redirectTo?: string): string {
  if (!redirectTo || !redirectTo.startsWith("/") || redirectTo.startsWith("//")) {
    return AUTH_ROUTES.authenticatedHome;
  }

  return redirectTo;
}

export function useLogin(options: UseLoginOptions = {}) {
  const queryClient = useQueryClient();

  return useMutation<AuthSession, Error, LoginRequest>({
    mutationFn: (payload) => authApi.login(payload),
    onSuccess: (session: AuthSession) => {
      queryClient.setQueryData(AUTH_QUERY_KEYS.currentUser, {
        user: session.user,
      });
      toast.success(AUTH_MESSAGES.loginSuccess);
      window.location.replace(getSafeRedirectPath(options.redirectTo));
    },
  });
}
