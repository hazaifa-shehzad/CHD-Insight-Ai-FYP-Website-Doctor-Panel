"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { authApi } from "@/auth/api/auth.api";
import { AUTH_MESSAGES } from "@/auth/constants/auth.constants";
import type {
  ForgotPasswordRequest,
  PasswordActionResponse,
} from "@/auth/types/auth.types";

export function useForgotPassword() {
  return useMutation<PasswordActionResponse, Error, ForgotPasswordRequest>({
    mutationFn: (payload) => authApi.forgotPassword(payload),
    onSuccess: () => {
      toast.success(AUTH_MESSAGES.forgotPasswordSuccess);
    },
  });
}
