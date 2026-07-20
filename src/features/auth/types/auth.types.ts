export type AuthUserRole = "doctor" | "clinical_staff" | "researcher";

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: AuthUserRole;
  avatarUrl?: string | null;
  institutionName?: string | null;
  permissions: string[];
}

export interface AuthSession {
  user: AuthUser;
  accessToken?: string;
  expiresAt?: string;
}

export interface CurrentUserResponse {
  user: AuthUser;
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}

export interface PasswordActionResponse {
  message: string;
}
