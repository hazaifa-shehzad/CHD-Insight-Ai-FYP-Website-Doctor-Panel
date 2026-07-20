"use client";

import { useQuery } from "@tanstack/react-query";

import { authApi } from "@/auth/api/auth.api";
import { AUTH_QUERY_KEYS } from "@/auth/constants/auth.constants";
import type { CurrentUserResponse } from "@/auth/types/auth.types";

interface UseCurrentUserOptions {
  enabled?: boolean;
}

export function useCurrentUser(options: UseCurrentUserOptions = {}) {
  return useQuery<
    CurrentUserResponse,
    Error,
    CurrentUserResponse,
    typeof AUTH_QUERY_KEYS.currentUser
  >({
    queryKey: AUTH_QUERY_KEYS.currentUser,
    queryFn: ({ signal }) => authApi.getCurrentUser(signal),
    enabled: options.enabled ?? true,
    staleTime: 60_000,
    retry: false,
    refetchOnWindowFocus: true,
  });
}
