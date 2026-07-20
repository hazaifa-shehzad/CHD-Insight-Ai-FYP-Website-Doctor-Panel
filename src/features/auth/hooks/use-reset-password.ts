"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { authApi } from "@/auth/api/auth.api";
import {
  AUTH_MESSAGES,
  AUTH_QUERY_KEYS,
} from "@/auth/constants/auth.constants";
import type {
  PasswordActionResponse,
  ResetPasswordRequest,
} from "@/auth/types/auth.types";

export function useResetPassword() {
  const queryClient = useQueryClient();

  return useMutation<PasswordActionResponse, Error, ResetPasswordRequest>({
    mutationFn: (payload) => authApi.resetPassword(payload),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: AUTH_QUERY_KEYS.all });
      toast.success(AUTH_MESSAGES.resetPasswordSuccess);
    },
  });
}
