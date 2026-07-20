import axios from "axios";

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
    const response = await authClient.post<AuthSession>(
      AUTH_ENDPOINTS.login,
      payload,
    );

    return response.data;
  },

  async logout(): Promise<void> {
    await authClient.post(AUTH_ENDPOINTS.logout);
  },

  async forgotPassword(
    payload: ForgotPasswordRequest,
  ): Promise<PasswordActionResponse> {
    const response = await authClient.post<PasswordActionResponse>(
      AUTH_ENDPOINTS.forgotPassword,
      payload,
    );

    return response.data;
  },

  async resetPassword(
    payload: ResetPasswordRequest,
  ): Promise<PasswordActionResponse> {
    const response = await authClient.post<PasswordActionResponse>(
      AUTH_ENDPOINTS.resetPassword,
      payload,
    );

    return response.data;
  },

  async getCurrentUser(signal?: AbortSignal): Promise<CurrentUserResponse> {
    const response = await authClient.get<CurrentUserResponse>(
      AUTH_ENDPOINTS.currentUser,
      { signal },
    );

    return response.data;
  },

  async refreshSession(): Promise<AuthSession> {
    const response = await authClient.post<AuthSession>(
      AUTH_ENDPOINTS.refreshSession,
    );

    return response.data;
  },
} as const;
