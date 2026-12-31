import axios from "axios";
import { z } from "zod";

import {
  AUTH_API_BASE_URL,
  AUTH_ENDPOINTS,
} from "@/auth/constants/auth.constants";
import type {
  AuthSession,
  CurrentUserResponse,
  ForgotPasswordRequest,
  LoginRequest,
  PasswordActionResponse,
  ResetPasswordRequest,
} from "@/auth/types/auth.types";
import { checkResponse } from "@/lib/api-response";

const accountSchema = z.object({
  user: z.object({
    id: z.string().min(1),
    email: z.string().min(1),
    role: z.enum(["doctor", "clinical_staff", "researcher"]),
  }),
});

const readAccount = <T>(payload: unknown): T =>
  checkResponse<T>(
    payload,
    accountSchema,
    "The sign-in service did not return a valid account.",
  );

const readPasswordAction = (payload: unknown): PasswordActionResponse =>
  checkResponse<PasswordActionResponse>(
    payload,
    z.object({ message: z.string().min(1) }),
    "The sign-in service did not confirm the request.",
  );

const authClient = axios.create({
  baseURL: AUTH_API_BASE_URL,
  withCredentials: true,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
  timeout: 15_000,
});

export const authApi = {
  async login(payload: LoginRequest): Promise<AuthSession> {
    const response = await authClient.post<unknown>(
      AUTH_ENDPOINTS.login,
      payload,
    );

    return readAccount<AuthSession>(response.data);
  },

  async logout(): Promise<void> {
    const response = await authClient.post(AUTH_ENDPOINTS.logout);
    if (response.status !== 204) throw new Error("The sign-out was not confirmed.");
  },

  async forgotPassword(
    payload: ForgotPasswordRequest,
  ): Promise<PasswordActionResponse> {
    const response = await authClient.post<unknown>(
      AUTH_ENDPOINTS.forgotPassword,
      payload,
    );

    return readPasswordAction(response.data);
  },

  async resetPassword(
    payload: ResetPasswordRequest,
  ): Promise<PasswordActionResponse> {
    const response = await authClient.post<unknown>(
      AUTH_ENDPOINTS.resetPassword,
      payload,
    );

    return readPasswordAction(response.data);
  },

  async getCurrentUser(signal?: AbortSignal): Promise<CurrentUserResponse> {
    const response = await authClient.get<unknown>(
      AUTH_ENDPOINTS.currentUser,
      { signal },
    );

    return readAccount<CurrentUserResponse>(response.data);
  },

  async refreshSession(): Promise<AuthSession> {
    const response = await authClient.post<unknown>(
      AUTH_ENDPOINTS.refreshSession,
    );

    return readAccount<AuthSession>(response.data);
  },
} as const;
